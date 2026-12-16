// Build seed JSON (vocabulary + kanji) from open data sources only — no AI generation.
//  - Word lists: MinnaNoDS (Minna no Nihongo 1–50), open-anki-jlpt-decks (N3, MIT)
//  - Vietnamese meanings/examples: JSDict nhat_viet.db (GPL-3.0)
//  - Kanji: kanji-data (MIT, from KANJIDIC), KANJIDIC2 Vietnamese readings (EDRDG, CC BY-SA), JSDict kj table
// usage: node build.js <dlDir> <dl2Dir> <outDir>
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { DatabaseSync } = require('node:sqlite');
const [DL, DL2, OUT] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const db = new DatabaseSync(path.join(DL2, 'nv', 'nhat_viet.db.db'), { readOnly: true });

// ---------- dictionary ----------
const jvRows = db.prepare('select word, meaning from jv').all();
const JV = new Map(); // word -> [entries]
for (const r of jvRows) { const k = r.word.trim(); if (!JV.has(k)) JV.set(k, []); JV.get(k).push(r.meaning); }
const POSMAP = [[/^v5|^v1|^vs|^vk|^vz|^vi|^vt/, 'Động từ'], [/^adj-i/, 'Tính từ い'], [/^adj-na/, 'Tính từ な'], [/^adv/, 'Phó từ'], [/^conj/, 'Liên từ'], [/^prt/, 'Trợ từ'], [/^pn/, 'Đại từ'], [/^int/, 'Thán từ'], [/^ctr/, 'Lượng từ'], [/^exp/, 'Cụm từ/Mẫu câu'], [/^pref|^suf/, 'Tiền tố/Hậu tố'], [/^n/, 'Danh từ']];
const K2H = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
function parseEntry(m) {
  const head = /「\s*([^」]*)」/.exec(m); // reading (or kanji form when the key is kana)
  const posTag = /☆\s*([^◆※]+)/.exec(m);
  const senses = [...m.matchAll(/◆\s*([^◆※☆]+)/g)].map(a => a[1].trim().replace(/\s*\.$/, '').trim()).filter(Boolean);
  const examples = [...m.matchAll(/※\s*([^◆※☆]+)/g)].map(a => a[1].trim().replace(/\s*\.$/, '')).map(s => { const i = s.indexOf(':'); return i > 0 ? { jp: s.slice(0, i).trim(), vi: s.slice(i + 1).trim() } : null; }).filter(Boolean);
  let pos = null;
  if (posTag) { const tags = posTag[1].split(',').map(s => s.trim()); for (const t of tags) { const f = POSMAP.find(([re]) => re.test(t)); if (f) { pos = f[1]; break; } } }
  return { head: head ? head[1].trim() : '', pos, senses, examples };
}
const GODAN = { い: 'う', き: 'く', ぎ: 'ぐ', し: 'す', ち: 'つ', に: 'ぬ', び: 'ぶ', み: 'む', り: 'る' };
function dictForms(w) {
  if (!w.endsWith('ます')) return [w];
  const st = w.slice(0, -2); const out = [];
  if (st.endsWith('し')) { out.push(st.slice(0, -1) + 'する', st.slice(0, -1)); }
  if (st === '来' || st === 'き') out.push(st === '来' ? '来る' : 'くる');
  out.push(st + 'る');
  const last = st.slice(-1); if (GODAN[last]) out.push(st.slice(0, -1) + GODAN[last]);
  return [...new Set(out)];
}
function lookup(word0, kana0) {
  const forms = dictForms(word0), kforms = dictForms(kana0 || '');
  for (let i = 0; i < Math.max(forms.length, kforms.length); i++) {
    const r = lookup1(forms[Math.min(i, forms.length - 1)], kforms[Math.min(i, kforms.length - 1)]);
    if (r && r.exact) return r;
  }
  for (let i = 0; i < forms.length; i++) { const r = lookup1(forms[i], kforms[Math.min(i, kforms.length - 1)]); if (r) return r; }
  return null;
}
function lookup1(word, kana) {
  const cands = [];
  const kanaH = K2H(kana || '').replace(/[～〜［］\[\]]/g, '');
  for (const key of [word, kana, word.replace(/[～〜]/g, ''), kana && kana.replace(/[～〜]/g, '')].filter(Boolean)) {
    for (const m of JV.get(key) || []) for (const sub of m.split('∴').filter(x => x.trim())) cands.push({ key, ...parseEntry(sub) });
  }
  if (!cands.length) return null;
  // prefer the entry whose reading matches our kana
  const score = c => (K2H(c.head).replace(/\s/g, '') === kanaH ? 4 : 0) + (c.key === word ? 2 : 0) + (c.senses.length ? 1 : 0);
  cands.sort((a, b) => score(b) - score(a));
  const best = cands[0]; const exact = score(best) >= 4;
  if (!best.senses.length) return null;
  const senses = [...new Set(best.senses.filter(s => !/^[぀-ヿ一-鿿]+$/.test(s)))].slice(0, 4);
  const ex = cands.flatMap(c => c.examples).map(e => ({ jp: e.jp.replace(/[.．]$/, '。'), vi: e.vi })).filter(e => e.jp.length >= 6 && e.jp.length <= 35 && e.vi.length <= 110 && /([。？！?]|[るたすいだかねよう])$/.test(e.jp) && e.jp.includes(word))
    .sort((a, b) => (b.jp.includes(word) - a.jp.includes(word)) || (/[。？！]$/.test(b.jp) - /[。？！]$/.test(a.jp)) || a.jp.length - b.jp.length)[0] || null;
  return { vi: senses.join('; '), pos: best.pos, ex, exact };
}

// ---------- Hán Việt ----------
const kd = zlib.gunzipSync(fs.readFileSync(path.join(DL, 'kanjidic2.xml.gz'))).toString('utf8');
const VN = {}, RAD = {};
for (const m of kd.matchAll(/<literal>(.)<\/literal>([\s\S]*?)<\/character>/g)) {
  const r = [...m[2].matchAll(/<reading r_type="vietnam">([^<]+)<\/reading>/g)].map(a => a[1]);
  if (r.length) VN[m[1]] = r;
  const rad = /<rad_value rad_type="classical">(\d+)<\/rad_value>/.exec(m[2]);
  if (rad) RAD[m[1]] = String.fromCodePoint(0x2F00 + Number(rad[1]) - 1).normalize('NFKC');
}
const KJ = Object.fromEntries(db.prepare('select kanji, hanviet, meaning from kj').all().map(r => [r.kanji, r]));
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : s;
function hanViet(c) {
  const kj = KJ[c] && KJ[c].hanviet ? KJ[c].hanviet.split(/[,、]/)[0].trim() : null;
  return cap(kj || (VN[c] ? VN[c][0] : null));
}
const isKanji = c => /[一-鿿]/.test(c);
const breakdown = w => { const p = [...new Set([...w].filter(isKanji))].map(c => hanViet(c) ? `${c} (${hanViet(c)})` : c); return p.length ? p.join(' + ') : null; };

// ---------- romaji ----------
const RM = {あ:'a',い:'i',う:'u',え:'e',お:'o',か:'ka',き:'ki',く:'ku',け:'ke',こ:'ko',さ:'sa',し:'shi',す:'su',せ:'se',そ:'so',た:'ta',ち:'chi',つ:'tsu',て:'te',と:'to',な:'na',に:'ni',ぬ:'nu',ね:'ne',の:'no',は:'ha',ひ:'hi',ふ:'fu',へ:'he',ほ:'ho',ま:'ma',み:'mi',む:'mu',め:'me',も:'mo',や:'ya',ゆ:'yu',よ:'yo',ら:'ra',り:'ri',る:'ru',れ:'re',ろ:'ro',わ:'wa',を:'o',ん:'n',が:'ga',ぎ:'gi',ぐ:'gu',げ:'ge',ご:'go',ざ:'za',じ:'ji',ず:'zu',ぜ:'ze',ぞ:'zo',だ:'da',ぢ:'ji',づ:'zu',で:'de',ど:'do',ば:'ba',び:'bi',ぶ:'bu',べ:'be',ぼ:'bo',ぱ:'pa',ぴ:'pi',ぷ:'pu',ぺ:'pe',ぽ:'po',ぁ:'a',ぃ:'i',ぅ:'u',ぇ:'e',ぉ:'o',ゔ:'vu'};
const YO = {ゃ:'a',ゅ:'u',ょ:'o'};
function romaji(kana) {
  const s = K2H(kana); let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], n = s[i + 1];
    if (c === 'っ') { const nx = romaji(s.slice(i + 1, i + 2)); out += nx ? (nx.startsWith('ch') ? 't' : nx[0]) : ''; continue; }
    if (c === 'ー') { out += out.slice(-1); continue; }
    if (n && YO[n] && RM[c]) { const b = RM[c]; out += (['shi','chi','ji'].includes(b) ? b.slice(0, -1) : b.slice(0, -1) + 'y') + YO[n]; i++; continue; }
    if (n && 'ぁぃぅぇぉ'.includes(n) && RM[c]) { out += RM[c].slice(0, -1) + RM[n]; i++; continue; }
    out += RM[c] ?? c;
  }
  return out;
}
function parseCsv(t) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}

// ---------- VOCABULARY ----------
const titles = Object.fromEntries(fs.readFileSync(path.join(DL, 'grammar_input.txt'), 'utf8').split('#MINNA')[0].split('\n').filter(l => /^\d+\|/.test(l)).map(l => l.split('|').map(s => s.trim())));
const minna = JSON.parse(fs.readFileSync(path.join(DL, 'minna.json'), 'utf8')).map(w => ({
  word: (w.kanji || w.kana).replace(/[ 　]/g, ''), kana: w.kana.replace(/[ 　]/g, ''), romaji: w.romaji, en: w.en, lesson: w.lesson, level: w.lesson <= 25 ? 'N5' : 'N4',
}));
const seen = new Set(minna.flatMap(w => [w.word, w.kana]));
const n3 = []; const n3seen = new Set();
for (const [expr, reading, meaning] of parseCsv(fs.readFileSync(path.join(DL, 'vocab_n3.csv'), 'utf8')).slice(1).filter(r => r[0])) {
  const e = expr.replace(/\s*[（(][^)）]*[)）]/g, '').split(/[;；、]/)[0].trim(), rd = (reading || expr).replace(/\s*[（(][^)）]*[)）]/g, '').split(/[;；、]/)[0].trim();
  if (seen.has(e) || n3seen.has(e)) continue; n3seen.add(e);
  n3.push({ word: e, kana: rd, romaji: romaji(rd), en: meaning, level: 'N3' });
}
const stats = { found: 0, missing: [] };
const enrich = w => {
  // strip textbook notation for lookup: 「いろいろ［な］」→ いろいろ, 「あの人（あの方）」→ あの人
  const clean = s => s.replace(/^[－～〜]+|[－～〜]+$/g, '').replace(/［[^］]*］|\[[^\]]*\]|（[^）]*）|\([^)]*\)/g, '');
  const r = lookup(clean(w.word), clean(w.kana));
  if (r) stats.found++; else stats.missing.push(w.word);
  return { ...w, vi: r ? r.vi : null, pos: r ? r.pos : null, ex: r ? r.ex : null };
};
const MANUAL = fs.existsSync(path.join(DL2, 'manual_vi.json')) ? JSON.parse(fs.readFileSync(path.join(DL2, 'manual_vi.json'), 'utf8')) : {};
const OVERRIDE = fs.existsSync(path.join(DL2, 'override_vi.json')) ? JSON.parse(fs.readFileSync(path.join(DL2, 'override_vi.json'), 'utf8')) : {};
const all = [...minna, ...n3].map(enrich).map(w => OVERRIDE[w.word] ? { ...w, vi: OVERRIDE[w.word], ex: null } : w).map(w => (!w.vi && MANUAL[w.word]) ? { ...w, vi: MANUAL[w.word].vi || MANUAL[w.word], pos: w.pos || MANUAL[w.word].pos || null } : w);
console.log(`vocab: minna=${minna.length} n3=${n3.length} found=${stats.found} missing=${stats.missing.length}`);

const isKata = s => /^[゠-ヿ・ー～〜]+$/.test(s);
const cls = w => isKata(w.word) ? 'Katakana (カタカナ語)' : w.pos === 'Động từ' ? 'Động từ (動詞)' : (w.pos || '').startsWith('Tính từ') ? 'Tính từ (形容詞)'
  : ['Phó từ', 'Liên từ', 'Thán từ', 'Cụm từ/Mẫu câu', 'Trợ từ'].includes(w.pos) ? 'Phó từ & Từ nối (副詞・接続詞)' : 'Danh từ (名詞)';
const ORDER = ['Danh từ (名詞)', 'Động từ (動詞)', 'Tính từ (形容詞)', 'Phó từ & Từ nối (副詞・接続詞)', 'Katakana (カタカナ語)'];
let ln = 0;
for (const c of ORDER) {
  const g = all.filter(w => w.level === 'N3' && cls(w) === c);
  for (let i = 0; i < g.length; i += 25) { ln++; const part = g.length > 25 ? ` ${i / 25 + 1}` : ''; g.slice(i, i + 25).forEach(w => { w.lesson = ln; w.ltitle = `Unit ${ln}: ${c}${part}`; w.topic = c.split(' (')[0]; }); }
}
const vocabOut = all.map(w => ({
  word: w.word, hiragana: w.kana, romaji: w.romaji, meaningVi: w.vi || w.en,
  exampleSentence: w.ex ? w.ex.jp : null, exampleTranslation: w.ex ? w.ex.vi : null,
  partOfSpeech: w.pos, topic: w.level === 'N3' ? w.topic : titles[w.lesson], kanji: breakdown(w.word),
  lessonNumber: w.lesson, lessonTitle: w.level === 'N3' ? w.ltitle : `Bài ${w.lesson}: ${titles[w.lesson]}`, jlptLevel: w.level,
}));
fs.writeFileSync(path.join(OUT, 'vocabulary.json'), JSON.stringify(vocabOut, null, 1));
fs.writeFileSync(path.join(DL2, 'vocab_missing.json'), JSON.stringify(all.filter(w => !w.vi).map(({ word, kana, en, level, lesson }) => ({ word, kana, en, level, lesson })), null, 1));

// ---------- KANJI ----------
const kj = JSON.parse(fs.readFileSync(path.join(DL, 'kanji.json'), 'utf8'));
const list = Object.entries(kj).filter(([, v]) => [5, 4, 3].includes(v.jlpt_new))
  .sort((a, b) => (b[1].jlpt_new - a[1].jlpt_new) || ((a[1].freq || 9999) - (b[1].freq || 9999)));
const lvlRank = { N5: 0, N4: 1, N3: 2 };
const counters = {}; let noVi = [];
const kanjiOut = list.map(([c, v]) => {
  const level = 'N' + v.jlpt_new;
  counters[level] = (counters[level] || 0) + 1;
  // example: shortest common word from our vocabulary (same or easier level) containing this kanji
  const exw = vocabOut.filter(w => w.word.includes(c) && w.meaningVi && lvlRank[w.jlptLevel] <= lvlRank[level] + 1 && w.word.length > 1)
    .sort((a, b) => lvlRank[a.jlptLevel] - lvlRank[b.jlptLevel] || a.word.length - b.word.length)[0];
  const meaning = KJ[c] ? KJ[c].meaning : null; if (!meaning) noVi.push(c);
  return {
    kanji: c, onyomi: v.readings_on.map(s => s.replace(/[ぁ-ゖ]/g, ch => String.fromCharCode(ch.charCodeAt(0) + 0x60))).join('、'),
    kunyomi: v.readings_kun.join('、'), hanViet: hanViet(c) ? hanViet(c).toUpperCase() : null, meaningVi: meaning,
    exampleSentence: exw ? (exw.word !== exw.hiragana ? `${exw.word}（${exw.hiragana}）` : exw.word) : null,
    exampleTranslation: exw ? exw.meaningVi.split(';')[0] : null,
    jlptLevel: level, radical: RAD[c] || null, strokeCount: v.strokes, lessonNumber: Math.ceil(counters[level] / 15), en: v.meanings.slice(0, 3).join(', '),
  };
});
const groups = {}; kanjiOut.forEach(k => (groups[k.jlptLevel + k.lessonNumber] ||= []).push(k.kanji));
kanjiOut.forEach(k => { k.lessonTitle = `Bài ${k.lessonNumber}: ${groups[k.jlptLevel + k.lessonNumber].join(' ')}`; });
console.log(`kanji: ${kanjiOut.length}, no vi meaning: ${noVi.length} ${noVi.join('')}, no example: ${kanjiOut.filter(k => !k.exampleSentence).length}`);
fs.writeFileSync(path.join(OUT, 'kanji.json'), JSON.stringify(kanjiOut.map(({ en, ...k }) => k), null, 1));
fs.writeFileSync(path.join(DL2, 'kanji_missing.json'), JSON.stringify(kanjiOut.filter(k => !k.meaningVi).map(k => ({ kanji: k.kanji, hv: k.hanViet, en: k.en })), null, 1));
