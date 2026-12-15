import { useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import AppLayout from "../../../shared/components/layout/AppLayout";
import Icon from "../../../shared/ui/Icon";
import { Page, PageHeader, Card, Button, Segmented, Field, Alert } from "../../../shared/ui/ui";
import { Modal, Toast } from "../../../shared/ui/overlay";
import { useToast } from "../../../shared/ui/hooks";
import { API_BASE, authHeaders, cx, inputClass } from "../../../shared/ui/utils";

const CARD_TYPES = [
  { id: "VOCAB", label: "Từ vựng" },
  { id: "KANJI", label: "Kanji" },
  { id: "GRAMMAR", label: "Ngữ pháp" },
];

const SEPARATORS = [
  { id: ":", label: "Dấu hai chấm  :" },
  { id: "\t", label: "Tab" },
  { id: ",", label: "Dấu phẩy  ," },
  { id: "|", label: "Gạch đứng  |" },
];

export default function CreateFlashcardSetPage() {
  const navigate = useNavigate();
  const nextId = useRef(4);
  const [info, setInfo] = useState({ title: "", description: "", isPublic: false });
  const [cardType, setCardType] = useState("VOCAB");
  const [cards, setCards] = useState([
    { id: 1, front: "", back: "", example: "" },
    { id: 2, front: "", back: "", example: "" },
    { id: 3, front: "", back: "", example: "" },
  ]);
  const [preview, setPreview] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [batchOpen, setBatchOpen] = useState(false);
  const [batchText, setBatchText] = useState("");
  const [separator, setSeparator] = useState(":");
  const [toast, showToast] = useToast();

  const newId = () => nextId.current++;
  const complete = cards.filter((c) => c.front.trim() && c.back.trim());
  const previewCard = cards[preview] || cards[0];

  const updateCard = (id, field, value) => setCards((cs) => cs.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  const addCard = () => {
    setCards((cs) => [...cs, { id: newId(), front: "", back: "", example: "" }]);
    setPreview(cards.length);
  };
  const removeCard = (id) => {
    setCards((cs) => (cs.length > 1 ? cs.filter((c) => c.id !== id) : [{ id: newId(), front: "", back: "", example: "" }]));
    setPreview(0);
  };

  const batchRows = batchText
    .split("\n")
    .map((l) => l.split(separator).map((s) => s.trim()))
    .filter((p) => p.length >= 2 && p[0] && p[1]);

  const importBatch = () => {
    if (!batchRows.length) return;
    const fresh = batchRows.map((p) => ({ id: newId(), front: p[0], back: p[1], example: p[2] || "" }));
    setCards((cs) => [...cs.filter((c) => c.front.trim() || c.back.trim()), ...fresh]);
    setBatchOpen(false);
    setBatchText("");
    showToast(`Đã thêm ${fresh.length} thẻ.`);
  };

  const submit = async () => {
    if (!info.title.trim()) {
      setError("Vui lòng nhập tên bộ thẻ.");
      return;
    }
    if (!complete.length) {
      setError("Bộ thẻ cần ít nhất một thẻ có đủ mặt trước và mặt sau.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await axios.post(
        `${API_BASE}/flashcard-sets`,
        {
          title: info.title.trim(),
          description: info.description.trim(),
          isPublic: info.isPublic,
          cardType,
          cards: complete.map((c) => ({ frontText: c.front.trim(), backText: c.back.trim(), exampleText: c.example.trim(), cardType })),
        },
        { headers: authHeaders() }
      );
      navigate("/flashcards");
    } catch (err) {
      setError(err.response?.data?.message || "Không tạo được bộ thẻ. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout activePage="create-set">
      <Toast toast={toast} />
      <Page wide>
        <PageHeader
          title="Tạo bộ thẻ"
          description="Mỗi thẻ gồm mặt trước (tiếng Nhật), mặt sau (nghĩa) và câu ví dụ tuỳ chọn."
          actions={
            <>
              <Button variant="secondary" icon="list" onClick={() => setBatchOpen(true)}>
                Nhập nhanh
              </Button>
              <Button onClick={submit} disabled={saving}>
                {saving ? "Đang lưu..." : "Lưu bộ thẻ"}
              </Button>
            </>
          }
        />

        {error && <Alert>{error}</Alert>}

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <Card className="space-y-4 p-5">
              <Field label="Tên bộ thẻ" value={info.title} onChange={(e) => setInfo({ ...info, title: e.target.value })} placeholder="Ví dụ: Động từ N5 thường gặp" maxLength={120} />
              <Field label="Mô tả">
                <textarea
                  value={info.description}
                  onChange={(e) => setInfo({ ...info, description: e.target.value })}
                  rows={2}
                  maxLength={500}
                  placeholder="Bộ thẻ này dùng để làm gì? (không bắt buộc)"
                  className="w-full resize-none rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                />
              </Field>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div className="space-y-1.5">
                  <p className="text-[13px] font-semibold text-ink-700">Loại thẻ</p>
                  <Segmented options={CARD_TYPES} value={cardType} onChange={setCardType} />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[13px] font-semibold text-ink-700">Chia sẻ</p>
                  <Segmented
                    options={[
                      { id: "private", label: "Riêng tư" },
                      { id: "public", label: "Công khai" },
                    ]}
                    value={info.isPublic ? "public" : "private"}
                    onChange={(v) => setInfo({ ...info, isPublic: v === "public" })}
                  />
                </div>
              </div>
            </Card>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink-900">
                  Thẻ <span className="font-normal text-ink-500">· {complete.length} thẻ hoàn chỉnh</span>
                </h2>
              </div>
              {cards.map((c, i) => (
                <Card key={c.id} className={cx("p-4 transition-colors", preview === i && "border-ink-400")} onFocus={() => setPreview(i)}>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink-400">{i + 1}</span>
                    <button type="button" onClick={() => removeCard(c.id)} title="Xoá thẻ" className="grid h-7 w-7 place-items-center rounded-md text-ink-400 hover:bg-brand-50 hover:text-brand-700">
                      <Icon name="trash" className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input value={c.front} onChange={(e) => updateCard(c.id, "front", e.target.value)} placeholder="Mặt trước · 日本語" className={cx(inputClass, "font-jp")} />
                    <input value={c.back} onChange={(e) => updateCard(c.id, "back", e.target.value)} placeholder="Mặt sau · Tiếng Nhật" className={inputClass} />
                    <input value={c.example} onChange={(e) => updateCard(c.id, "example", e.target.value)} placeholder="Câu ví dụ (không bắt buộc)" className={cx(inputClass, "font-jp sm:col-span-2")} />
                  </div>
                </Card>
              ))}
              <button
                type="button"
                onClick={addCard}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-ink-300 py-4 text-sm font-semibold text-ink-600 transition-colors hover:border-ink-400 hover:bg-white hover:text-ink-900"
              >
                <Icon name="plus" className="h-4 w-4" /> Thêm thẻ
              </button>
            </div>
          </div>

          <aside className="space-y-3 lg:sticky lg:top-0">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-400">Xem trước</p>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="perspective-1000 block h-56 w-full"
              aria-label="Lật thẻ xem trước"
            >
              <div className={cx("transform-style-3d relative h-full w-full transition-transform duration-500", flipped && "rotate-y-180")}>
                <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-xl border border-ink-200 bg-white p-6 shadow-card">
                  <p className="font-jp text-3xl font-bold text-ink-950">{previewCard?.front || <span className="text-ink-300">Mặt trước</span>}</p>
                  <p className="mt-4 text-xs text-ink-400">Bấm để lật</p>
                </div>
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-ink-950 p-6 text-white shadow-card">
                  <p className="text-xl font-semibold">{previewCard?.back || <span className="text-ink-500">Mặt sau</span>}</p>
                  {previewCard?.example && <p className="mt-3 text-center font-jp text-sm text-ink-300">{previewCard.example}</p>}
                </div>
              </div>
            </button>
            <Card className="space-y-2 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-500">Số thẻ</span>
                <span className="font-semibold text-ink-900">{complete.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Loại</span>
                <span className="font-semibold text-ink-900">{CARD_TYPES.find((t) => t.id === cardType)?.label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Chia sẻ</span>
                <span className="font-semibold text-ink-900">{info.isPublic ? "Công khai" : "Riêng tư"}</span>
              </div>
            </Card>
            <Button className="w-full" onClick={submit} disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu bộ thẻ"}
            </Button>
          </aside>
        </div>
      </Page>

      <Modal
        open={batchOpen}
        onClose={() => setBatchOpen(false)}
        title="Nhập nhanh nhiều thẻ"
        footer={
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-ink-500">{batchRows.length} thẻ hợp lệ</span>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setBatchOpen(false)}>
                Huỷ
              </Button>
              <Button onClick={importBatch} disabled={!batchRows.length}>
                Thêm {batchRows.length || ""} thẻ
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4 p-5">
          <p className="text-sm text-ink-600">Mỗi dòng một thẻ, theo thứ tự: mặt trước, mặt sau, ví dụ (không bắt buộc).</p>
          <div className="space-y-1.5">
            <p className="text-[13px] font-semibold text-ink-700">Ký tự phân cách</p>
            <Segmented options={SEPARATORS} value={separator} onChange={setSeparator} />
          </div>
          <textarea
            value={batchText}
            onChange={(e) => setBatchText(e.target.value)}
            rows={9}
            placeholder={`食べる${separator === "\t" ? "\t" : separator}Ăn\n飲む${separator === "\t" ? "\t" : separator}Uống`}
            className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 font-jp text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
        </div>
      </Modal>
    </AppLayout>
  );
}
