// Build grammar seed from hand-written files grammar_a/b (Minna 1-50) and grammar_c (N3).
const fs = require('fs'), path = require('path');
const [DL, DL2, OUT] = process.argv.slice(2);
const titles = Object.fromEntries(fs.readFileSync(path.join(DL, 'grammar_input.txt'), 'utf8').split('#MINNA')[0].split('\n').filter(l => /^\d+\|/.test(l)).map(l => l.trim().split('|')));
const out = [], errors = [], groups = [];
for (const f of ['grammar_a.txt', 'grammar_b.txt', 'grammar_c.txt']) {
  fs.readFileSync(path.join(DL2, f), 'utf8').split('\n').map(l => l.trim()).filter(Boolean).forEach((line, i) => {
    const p = line.split('|');
    if (p.length !== 7) { errors.push(`${f}:${i + 1} có ${p.length} cột`); return; }
    const [key, title, structure, meaningVi, explanation, cautionNotes, ex] = p;
    const examples = ex.split(';;').map(e => { const k = e.indexOf('='); if (k < 0) errors.push(`${f}:${i + 1} ví dụ thiếu "="`); return [e.slice(0, k).trim(), e.slice(k + 1).trim()]; });
    examples.forEach(([jp]) => { if (/[()（）]/.test(jp)) errors.push(`${f}:${i + 1} câu JP có ngoặc: ${jp}`); });
    let level, ln, lt, topic;
    if (/^\d+$/.test(key)) { ln = +key; level = ln <= 25 ? 'N5' : 'N4'; lt = `Bài ${ln}: ${titles[ln]}`; topic = titles[ln]; }
    else { if (!groups.includes(key)) groups.push(key); ln = groups.indexOf(key) + 1; level = 'N3'; lt = `Bài ${ln}: ${key}`; topic = key; }
    out.push({ title, structure, meaningVi, jlptLevel: level, topic, lessonNumber: ln, lessonTitle: lt, explanation, cautionNotes,
      examples: examples.map(([jp, vi]) => `• ${jp}(${vi})`).join('\n') });
  });
}
const c = {}; out.forEach(g => c[g.jlptLevel] = (c[g.jlptLevel] || 0) + 1);
console.log('grammar', out.length, c, 'errors', errors.length); errors.forEach(e => console.log('  ' + e));
const lessonsCovered = new Set(out.filter(g => g.jlptLevel !== 'N3').map(g => g.lessonNumber)); console.log('minna lessons covered', lessonsCovered.size);
fs.writeFileSync(path.join(OUT, 'grammar.json'), JSON.stringify(out, null, 1));
