import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import AppLayout from "../../../shared/components/layout/AppLayout";
import Icon from "../../../shared/ui/Icon";
import { Page, PageHeader, Tabs, Button, Badge, LoadingState, EmptyState } from "../../../shared/ui/ui";
import { Modal, Toast } from "../../../shared/ui/overlay";
import { useToast } from "../../../shared/ui/hooks";
import { API_BASE, authHeaders, cx, inputClass } from "../../../shared/ui/utils";

export default function MyFlashcardsPage() {
  const [mySets, setMySets] = useState([]);
  const [savedSets, setSavedSets] = useState([]);
  const [publicSets, setPublicSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("my");
  const [search, setSearch] = useState("");
  const [confirm, setConfirm] = useState(null); // { type: "delete" | "unsave", set }
  const [busy, setBusy] = useState(false);
  const [toast, showToast] = useToast();

  const loadMy = useCallback(() => axios.get(`${API_BASE}/flashcard-sets/my`, { headers: authHeaders() }).then((r) => setMySets(r.data || [])), []);
  const loadSaved = useCallback(() => axios.get(`${API_BASE}/flashcard-sets/saved`, { headers: authHeaders() }).then((r) => setSavedSets(r.data || [])), []);
  const loadPublic = useCallback(
    () => axios.get(`${API_BASE}/flashcard-sets/public`, { headers: authHeaders() }).then((r) => setPublicSets(r.data?.content || r.data || [])),
    []
  );

  useEffect(() => {
    Promise.allSettled([loadMy(), loadSaved(), loadPublic()]).finally(() => setLoading(false));
  }, [loadMy, loadSaved, loadPublic]);

  const savedIds = new Set(savedSets.map((s) => s.id));

  const run = async (fn, ok, fail) => {
    setBusy(true);
    try {
      await fn();
      showToast(ok);
    } catch {
      showToast(fail, "error");
    } finally {
      setBusy(false);
    }
  };

  const toggleVisibility = (set) =>
    run(
      async () => {
        await axios.put(`${API_BASE}/flashcard-sets/${set.id}/visibility`, { isPublic: !set.isPublic }, { headers: authHeaders() });
        await Promise.all([loadMy(), loadPublic()]);
      },
      set.isPublic ? "Đã chuyển về riêng tư." : "Bộ thẻ đã được chia sẻ công khai.",
      "Không cập nhật được quyền chia sẻ."
    );

  const saveSet = (set) =>
    run(
      async () => {
        await axios.post(`${API_BASE}/flashcard-sets/${set.id}/save`, {}, { headers: authHeaders() });
        await loadSaved();
      },
      `Đã lưu “${set.title}”.`,
      "Không lưu được bộ thẻ."
    );

  const confirmAction = () => {
    if (!confirm) return;
    const { type, set } = confirm;
    run(
      async () => {
        if (type === "delete") {
          await axios.delete(`${API_BASE}/flashcard-sets/${set.id}`, { headers: authHeaders() });
          await Promise.all([loadMy(), loadPublic()]);
        } else {
          await axios.delete(`${API_BASE}/flashcard-sets/${set.id}/unsave`, { headers: authHeaders() });
          await loadSaved();
        }
        setConfirm(null);
      },
      type === "delete" ? `Đã xoá “${set.title}”.` : `Đã bỏ lưu “${set.title}”.`,
      type === "delete" ? "Không xoá được bộ thẻ." : "Không bỏ lưu được."
    );
  };

  const list = tab === "my" ? mySets : tab === "saved" ? savedSets : publicSets;
  const q = search.trim().toLowerCase();
  const shown = q ? list.filter((s) => s.title?.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q)) : list;

  return (
    <AppLayout activePage="flashcards">
      <Toast toast={toast} />
      <Page wide>
        <PageHeader
          title="Bộ thẻ"
          description="Quản lý bộ thẻ của bạn, lưu bộ thẻ do cộng đồng chia sẻ và bắt đầu học."
          actions={
            <Button to="/create-set" icon="plus">
              Tạo bộ thẻ
            </Button>
          }
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Tabs
            className="flex-1"
            items={[
              { id: "my", label: "Của tôi", count: mySets.length },
              { id: "saved", label: "Đã lưu", count: savedSets.length },
              { id: "public", label: "Cộng đồng", count: publicSets.length },
            ]}
            value={tab}
            onChange={setTab}
          />
          <div className="relative sm:w-64">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm bộ thẻ" className={cx(inputClass, "pl-9")} />
          </div>
        </div>

        {loading ? (
          <LoadingState />
        ) : shown.length === 0 ? (
          <EmptyState
            icon="cards"
            title={q ? "Không tìm thấy bộ thẻ phù hợp" : tab === "my" ? "Bạn chưa có bộ thẻ nào" : tab === "saved" ? "Chưa lưu bộ thẻ nào" : "Chưa có bộ thẻ cộng đồng"}
            description={!q && tab === "my" ? "Tạo bộ thẻ đầu tiên, hoặc lưu từ vựng và Kanji vào bộ thẻ khi học." : !q && tab === "saved" ? "Khám phá tab Cộng đồng để lưu bộ thẻ người khác chia sẻ." : undefined}
            action={
              !q && tab === "my" ? (
                <Button to="/create-set" icon="plus">
                  Tạo bộ thẻ
                </Button>
              ) : !q && tab === "saved" ? (
                <Button variant="secondary" onClick={() => setTab("public")}>
                  Xem cộng đồng
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((set) => {
              const count = set.cardCount ?? set.totalCards ?? set.cards?.length ?? 0;
              const own = tab === "my" || set.isOwner;
              return (
                <div key={set.id} className="flex flex-col rounded-xl border border-ink-200/80 bg-white shadow-card">
                  <div className="flex-1 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="line-clamp-2 text-base font-semibold text-ink-900">{set.title}</h3>
                      {own ? (
                        <Badge tone={set.isPublic ? "blue" : "neutral"}>
                          <Icon name={set.isPublic ? "globe" : "lock"} className="h-3 w-3" />
                          {set.isPublic ? "Công khai" : "Riêng tư"}
                        </Badge>
                      ) : (
                        savedIds.has(set.id) && <Badge tone="green">Đã lưu</Badge>
                      )}
                    </div>
                    {set.description && <p className="mt-1.5 line-clamp-2 text-sm text-ink-500">{set.description}</p>}
                    <p className="mt-4 text-xs text-ink-500">
                      <span className="font-semibold text-ink-800">{count}</span> thẻ
                      {!own && (set.authorName || set.authorUsername) && <> · bởi {set.authorName || set.authorUsername}</>}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 border-t border-ink-100 px-4 py-3">
                    <Button size="sm" to={`/flashcards/${set.id}/study`} icon="play" disabled={count === 0}>
                      Học
                    </Button>
                    <Button size="sm" variant="secondary" to={`/flashcards/${set.id}/quiz`} disabled={count === 0}>
                      Kiểm tra
                    </Button>
                    <div className="ml-auto flex items-center gap-1">
                      {tab === "my" && (
                        <>
                          <IconAction icon={set.isPublic ? "lock" : "globe"} title={set.isPublic ? "Chuyển về riêng tư" : "Chia sẻ công khai"} onClick={() => toggleVisibility(set)} disabled={busy} />
                          <IconAction icon="trash" title="Xoá bộ thẻ" onClick={() => setConfirm({ type: "delete", set })} danger />
                        </>
                      )}
                      {tab === "saved" && <IconAction icon="x" title="Bỏ lưu" onClick={() => setConfirm({ type: "unsave", set })} />}
                      {tab === "public" && !own && !savedIds.has(set.id) && (
                        <Button size="sm" variant="ghost" icon="bookmark" onClick={() => saveSet(set)} disabled={busy}>
                          Lưu
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Page>

      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        size="sm"
        title={confirm?.type === "delete" ? "Xoá bộ thẻ" : "Bỏ lưu bộ thẻ"}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirm(null)}>
              Huỷ
            </Button>
            <Button variant={confirm?.type === "delete" ? "primary" : "dark"} onClick={confirmAction} disabled={busy}>
              {confirm?.type === "delete" ? "Xoá vĩnh viễn" : "Bỏ lưu"}
            </Button>
          </div>
        }
      >
        <p className="p-5 text-sm leading-relaxed text-ink-700">
          {confirm?.type === "delete" ? (
            <>
              Bộ thẻ <b>“{confirm?.set.title}”</b> cùng toàn bộ thẻ và lịch sử học sẽ bị xoá. Không thể hoàn tác.
            </>
          ) : (
            <>
              Bỏ <b>“{confirm?.set.title}”</b> khỏi danh sách đã lưu? Bạn có thể lưu lại bất cứ lúc nào.
            </>
          )}
        </p>
      </Modal>
    </AppLayout>
  );
}

function IconAction({ icon, title, onClick, disabled, danger }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className={cx(
        "grid h-8 w-8 place-items-center rounded-lg text-ink-400 transition-colors disabled:opacity-40",
        danger ? "hover:bg-brand-50 hover:text-brand-700" : "hover:bg-ink-100 hover:text-ink-800"
      )}
    >
      <Icon name={icon} className="h-4 w-4" />
    </button>
  );
}
