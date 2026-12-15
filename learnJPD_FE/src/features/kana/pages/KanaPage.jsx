import { useState } from "react";
import AppLayout from "../../../shared/components/layout/AppLayout";
import Icon from "../../../shared/ui/Icon";
import { Page, PageHeader, Tabs, Segmented, Badge, SpeakButton, EmptyState } from "../../../shared/ui/ui";
import { Modal } from "../../../shared/ui/overlay";
import { cx, inputClass } from "../../../shared/ui/utils";
import { HIRAGANA_GROUPS } from "../data/kanaData";
import KanaWritingCanvas from "../components/KanaWritingCanvas";
import KanaQuizView from "../components/KanaQuizView";

const CATEGORIES = [
  { id: "all", label: "Tất cả" },
  { id: "main", label: "Âm cơ bản" },
  { id: "dakuten", label: "Âm đục" },
  { id: "combo", label: "Âm ghép" },
];

export default function KanaPage() {
  const [tab, setTab] = useState("chart");
  const [script, setScript] = useState("hiragana");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  const q = query.trim().toLowerCase();
  const groups = HIRAGANA_GROUPS.filter((g) => category === "all" || g.category === category)
    .map((g) => ({
      ...g,
      items: q ? g.items.filter((i) => i.romaji.toLowerCase().includes(q) || i.hira.includes(q) || i.kata.includes(q)) : g.items,
    }))
    .filter((g) => g.items.length > 0);

  const charOf = (item) => (script === "hiragana" ? item.hira : item.kata);

  return (
    <AppLayout activePage="kana">
      <Page wide>
        <PageHeader title="Bảng chữ cái" description="Hiragana và Katakana: cách đọc, thứ tự nét, luyện viết và luyện nhận diện nhanh." />

        <Tabs
          items={[
            { id: "chart", label: "Bảng chữ & luyện viết", icon: "kana" },
            { id: "quiz", label: "Luyện nhận diện", icon: "zap" },
          ]}
          value={tab}
          onChange={setTab}
        />

        {tab === "chart" && (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <Segmented
                options={[
                  { id: "hiragana", label: "Hiragana あ" },
                  { id: "katakana", label: "Katakana ア" },
                ]}
                value={script}
                onChange={setScript}
              />
              <Segmented options={CATEGORIES} value={category} onChange={setCategory} />
              <div className="relative lg:ml-auto lg:w-64">
                <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm theo romaji, ví dụ: ka" className={cx(inputClass, "pl-9")} />
              </div>
            </div>

            {groups.length === 0 ? (
              <EmptyState icon="search" title="Không tìm thấy chữ phù hợp" />
            ) : (
              groups.map((g) => (
                <section key={g.id}>
                  <div className="mb-2.5 flex items-baseline gap-2">
                    <h2 className="text-sm font-semibold text-ink-900">{g.name}</h2>
                    <span className="text-xs text-ink-400">{g.items.length} chữ</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
                    {g.items.map((item) => (
                      <button
                        key={item.romaji + item.hira}
                        onClick={() => setSelected(item)}
                        className="group flex flex-col items-center rounded-xl border border-ink-200/80 bg-white py-4 shadow-card transition hover:-translate-y-0.5 hover:border-ink-300"
                      >
                        <span className="font-jp text-4xl font-medium leading-none text-ink-950">{charOf(item)}</span>
                        <span className="mt-2.5 text-xs font-semibold tracking-wide text-ink-500 group-hover:text-brand-600">{item.romaji}</span>
                      </button>
                    ))}
                  </div>
                </section>
              ))
            )}
          </div>
        )}

        {tab === "quiz" && <KanaQuizView />}
      </Page>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        size="lg"
        title={selected && <span className="capitalize">{script} · {selected.romaji}</span>}
      >
        {selected && (
          <div className="grid gap-6 p-6 md:grid-cols-[1fr_1.2fr]">
            <div className="space-y-5">
              <div className="flex items-center gap-5">
                <span className="font-jp text-7xl font-medium leading-none text-ink-950">{charOf(selected)}</span>
                <div>
                  <p className="text-2xl font-bold text-ink-900">{selected.romaji}</p>
                  {selected.strokes && <p className="text-sm text-ink-500">{selected.strokes} nét</p>}
                </div>
                <SpeakButton text={charOf(selected)} className="ml-auto" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  ["Hiragana", selected.hira],
                  ["Katakana", selected.kata],
                ].map(([label, ch]) => (
                  <div key={label} className="rounded-lg border border-ink-200 px-3 py-2.5">
                    <p className="text-xs text-ink-500">{label}</p>
                    <p className="font-jp text-2xl text-ink-900">{ch}</p>
                  </div>
                ))}
              </div>
              {selected.mnemonic && (
                <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50/60 p-3.5 text-sm text-amber-900">
                  <Icon name="lightbulb" className="mt-0.5 h-4 w-4 shrink-0" />
                  {selected.mnemonic}
                </div>
              )}
              {selected.exampleWord && (
                <div className="flex items-center gap-3 rounded-lg bg-ink-50 px-3.5 py-3">
                  <div className="flex-1">
                    <p className="font-jp text-base font-semibold text-ink-900">{selected.exampleWord}</p>
                    <p className="text-sm text-ink-600">{selected.exampleMeaning}</p>
                  </div>
                  <Badge>Ví dụ</Badge>
                  <SpeakButton text={selected.exampleWord.split(" ")[0]} size="sm" />
                </div>
              )}
            </div>
            <KanaWritingCanvas
              key={charOf(selected)}
              character={charOf(selected)}
              romaji={selected.romaji}
              strokes={selected.strokes || 1}
              strokeGuide={selected.strokeGuide || []}
            />
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
