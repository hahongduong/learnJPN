const fs=require('fs'),y=require('js-yaml');const ds=y.load(fs.readFileSync(process.argv[2],'utf8'));
const out=[];for(const l of ds.lessons){for(const w of ds[l.key]){if(!w.edition.includes(2))continue;out.push({lesson:l.id,kanji:w.kanji,kana:w.kana,romaji:w.romaji,en:w.meaning.en})}}
fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));
const c={};out.forEach(o=>c[o.lesson]=(c[o.lesson]||0)+1);console.log(out.length,JSON.stringify(c));
console.log(out.filter(o=>o.lesson==10).slice(0,8));console.log(Object.keys(ds).filter(k=>!k.startsWith('lesson')));
