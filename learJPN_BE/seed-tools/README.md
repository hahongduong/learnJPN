# seed-tools

Dựng lại `src/main/resources/seed/*.json` từ nguồn mở (xem `src/main/resources/seed/SOURCES.md`). Cần Node 22.5+ (dùng `node:sqlite`).

1. Tải nguồn vào một thư mục `dl/`: `minna-no-ds.yaml` (MinnaNoDS), `vocab_n3.csv` (open-anki-jlpt-decks `src/n3.csv`),
   `kanji.json` (kanji-data), `kanjidic2.xml.gz` (EDRDG); copy `handwritten/grammar_input.txt` vào `dl/`.
2. Tải `assets/databases/nhat_viet.db.zip` của JSDict, giải nén vào `dl2/nv/`; copy các file trong `handwritten/` vào `dl2/`.
3. `npm i js-yaml` rồi chạy:
   - `node minna_parse.js dl/minna-no-ds.yaml dl/minna.json`
   - `node build.js dl dl2 ../src/main/resources/seed`
   - `node grammar_build.js dl dl2 ../src/main/resources/seed`
4. Xóa bảng `vocabulary`, `kanji`, `grammar` rồi khởi động lại backend để nạp lại.
