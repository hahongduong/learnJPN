# Nguồn dữ liệu seed (N5–N3)

Các file `vocabulary.json`, `kanji.json`, `grammar.json` được `DataInitializer` nạp khi bảng trống.
Script dựng lại nằm trong `learJPN_BE/seed-tools/`. Không có dữ liệu nào do AI sinh ra.

| Phần | Nguồn | Giấy phép |
|---|---|---|
| Danh sách từ N5 (bài 1–25), N4 (bài 26–50) theo Minna no Nihongo bản 2 | MinnaNoDS – github.com/vitto4/MinnaNoDS | Danh sách từ thuộc 3A Corporation; chỉ dùng phi thương mại, kèm sách |
| Danh sách từ N3 | open-anki-jlpt-decks – github.com/jamsinclair/open-anki-jlpt-decks | MIT |
| Nghĩa tiếng Việt + câu ví dụ của từ vựng, nghĩa Kanji | JSDict `nhat_viet.db` – github.com/philongrobo/jsdict | GPL-3.0 |
| Danh sách Kanji N5–N3, On/Kun, số nét | kanji-data – github.com/davidluzgouveia/kanji-data (từ KANJIDIC) | MIT / EDRDG |
| Âm Hán Việt, bộ thủ | KANJIDIC2 – edrdg.org | CC BY-SA 4.0 (EDRDG) |
| Nghĩa cho ~400 từ/câu giao tiếp thiếu trong từ điển, sửa ~100 từ đồng âm | Viết tay: `seed-tools/handwritten/manual_vi.json`, `override_vi.json` | – |
| Ngữ pháp: danh sách mẫu theo bài Minna 1–50, 134 mẫu N3 theo nhóm chức năng; giải thích và ví dụ | Viết tay: `seed-tools/handwritten/grammar_*.txt` (không chép từ sách) | – |

N3 dùng danh sách JLPT N3 chuẩn, chia Unit theo từ loại (kiểu Mimikara) và nhóm chức năng (kiểu Shin Kanzen),
không khớp đúng số Unit của hai cuốn sách.
