<div align="center">

# 🇯🇵 NihonAI · learnJPD

### Nền tảng học tiếng Nhật dành cho người Việt

**Học tiếng Nhật bài bản. Nhớ lâu từ ngày đầu.**

Từ vựng, Kanji, ngữ pháp và đọc hiểu theo lộ trình **JLPT N5 → N1**, ôn tập lặp lại ngắt quãng bằng thuật toán **FSRS**,
học Kanji nhanh hơn nhờ **âm Hán Việt**, cùng **trợ lý AI** giải đáp bằng tiếng Việt.

<br/>

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)

<br/>

<img src="docs/screenshots/landing.png" alt="Trang chủ NihonAI" width="100%"/>

</div>

---

## 📑 Mục lục

- [Giới thiệu](#-giới-thiệu)
- [Tính năng nổi bật](#-tính-năng-nổi-bật)
- [Hình ảnh giao diện](#-hình-ảnh-giao-diện)
- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Kiến trúc hệ thống](#-kiến-trúc-hệ-thống)
- [Cấu trúc thư mục](#-cấu-trúc-thư-mục)
- [Cài đặt & chạy dự án](#-cài-đặt--chạy-dự-án)
- [API chính](#-api-chính)
- [Triển khai](#-triển-khai)

---

## 📖 Giới thiệu

**NihonAI (learnJPD)** là ứng dụng web full-stack giúp người Việt học tiếng Nhật một cách có hệ thống:

- 📚 Kho dữ liệu lớn: **4.134 từ vựng**, **612 chữ Kanji**, **371 mẫu ngữ pháp**, chia theo bài học và cấp độ JLPT.
- 🧠 Mỗi ngày có sẵn một **kế hoạch ôn tập ngắn**, chọn đúng những thẻ bạn sắp quên.
- 🀄 Tận dụng lợi thế của người Việt: **âm Hán Việt** giúp đoán cách đọc On và nghĩa của Kanji.
- 🤖 **Trợ lý AI** (Google Gemini) trả lời mọi câu hỏi về tiếng Nhật bằng tiếng Việt.

---

## ✨ Tính năng nổi bật

| | Tính năng | Mô tả |
|:-:|---|---|
| 🏠 | **Tổng quan (Dashboard)** | Lời chào theo buổi, chuỗi ngày học, điểm kinh nghiệm (XP), nhiệm vụ hằng ngày và lộ trình học theo từng chặng cho cấp độ mục tiêu (N5 → N1). |
| 🔁 | **Ôn tập lặp lại ngắt quãng (SRS)** | Thuật toán **FSRS** tính lịch ôn cho từng thẻ, tỷ lệ nhớ mục tiêu 90%, giới hạn số thẻ mới mỗi ngày. |
| あ | **Bảng chữ cái Kana** | Hiragana & Katakana: âm cơ bản, âm đục, âm ghép; luyện viết theo thứ tự nét và luyện nhận diện nhanh. |
| 📘 | **Từ vựng** | Học theo bài (giáo trình Minna no Nihongo) hoặc theo chủ đề, có phát âm, romaji, ví dụ; lưu từ vào bộ thẻ để ôn. |
| 漢 | **Kanji** | Mỗi chữ có âm Hán Việt, cách đọc On/Kun, nghĩa và từ ghép thường gặp. |
| 🇻🇳 | **Hán Việt** | Quy luật chuyển âm Hán Việt ↔ âm On (vần cuối → đuôi âm On…), tra cứu và luyện tập. |
| 📝 | **Ngữ pháp** | Mẫu câu theo bài học: cấu trúc, cách dùng, lưu ý và ví dụ song ngữ. |
| 📖 | **Đọc hiểu (Dokkai)** | Bài đọc theo cấp độ có **furigana**, nghe bài đọc, bản dịch, chỉnh cỡ chữ và câu hỏi kiểm tra. |
| 🗂️ | **Bộ thẻ (Flashcards)** | Tạo bộ thẻ riêng, lưu bộ thẻ cộng đồng, học lật thẻ và làm bài kiểm tra từ bộ thẻ. |
| ✨ | **Trợ lý AI** | Chat với Gemini ngay trên mọi trang, có gợi ý câu hỏi sẵn (phân biệt は/が, chia thể て…). |
| 🔐 | **Xác thực JWT** | Đăng ký / đăng nhập, token 24h, tự đăng xuất sau 1 giờ không hoạt động. |

---

## 🖼️ Hình ảnh giao diện

### 🔑 Đăng nhập

<img src="docs/screenshots/login.png" alt="Đăng nhập" width="100%"/>

### 🏠 Tổng quan học tập

Theo dõi chuỗi ngày học, XP, nhiệm vụ hôm nay và lộ trình theo chặng của cấp độ mục tiêu.

<img src="docs/screenshots/dashboard.png" alt="Dashboard" width="100%"/>

### あ Bảng chữ cái Hiragana & Katakana

<img src="docs/screenshots/kana.png" alt="Bảng chữ cái" width="100%"/>

### 📘 Từ vựng & 漢 Kanji

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/vocabulary.png" alt="Từ vựng"/></td>
    <td width="50%"><img src="docs/screenshots/kanji.png" alt="Kanji"/></td>
  </tr>
  <tr>
    <td align="center"><b>Từ vựng theo bài học, có phát âm</b></td>
    <td align="center"><b>Kanji kèm âm Hán Việt & nghĩa</b></td>
  </tr>
</table>

### 🇻🇳 Hán Việt: quy luật chuyển âm

<img src="docs/screenshots/hanviet.png" alt="Hán Việt" width="100%"/>

### 📝 Ngữ pháp

<img src="docs/screenshots/grammar.png" alt="Ngữ pháp" width="100%"/>

### 📖 Đọc hiểu

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/reading.png" alt="Danh sách bài đọc"/></td>
    <td width="50%"><img src="docs/screenshots/reading-detail.png" alt="Chi tiết bài đọc"/></td>
  </tr>
  <tr>
    <td align="center"><b>Danh sách bài đọc theo cấp độ</b></td>
    <td align="center"><b>Furigana, nghe, bản dịch & câu hỏi</b></td>
  </tr>
</table>

### ✨ Trợ lý AI

<img src="docs/screenshots/ai-assistant.png" alt="Trợ lý AI" width="100%"/>

---

## 🛠️ Công nghệ sử dụng

<table>
<tr>
<td valign="top" width="33%">

**Frontend** · `learnJPD_FE`

- React 19 + Vite 8
- React Router 7
- Tailwind CSS 4
- Axios
- ESLint

</td>
<td valign="top" width="33%">

**Backend** · `learJPN_BE`

- Spring Boot 3.5 (Java 17)
- Spring Security + JWT (jjwt)
- Spring Data JPA / Hibernate
- Spring WebFlux (gọi Gemini API)
- Lombok, Validation

</td>
<td valign="top" width="33%">

**Hạ tầng**

- MySQL 8.4 (utf8mb4)
- Docker & Docker Compose
- Nginx (phục vụ React + proxy `/api`)
- Cloudflare (HTTPS)

</td>
</tr>
</table>

---

## 🏗️ Kiến trúc hệ thống

```
┌──────────────┐      HTTPS      ┌──────────────────────────────┐
│  Trình duyệt │ ──────────────▶ │  web · Nginx                 │
└──────────────┘                 │  ├─ React SPA (build Vite)   │
                                 │  └─ /api ─┐ reverse proxy    │
                                 └───────────┼──────────────────┘
                                             ▼
                                 ┌──────────────────────────────┐      ┌───────────────┐
                                 │  backend · Spring Boot :8080 │ ───▶ │ Google Gemini │
                                 │  JWT · SRS (FSRS) · REST API │      └───────────────┘
                                 └───────────┬──────────────────┘
                                             ▼
                                 ┌──────────────────────────────┐
                                 │  mysql · MySQL 8.4           │
                                 │  volume: mysql_data          │
                                 └──────────────────────────────┘
```

---

## 📂 Cấu trúc thư mục

```
learnJPD/
├── learnJPD_FE/                 # Frontend React
│   └── src/
│       ├── app/                 # App.jsx, khai báo routes
│       ├── features/            # Chia theo tính năng
│       │   ├── auth/  dashboard/  review/  flashcards/
│       │   ├── kana/  vocabulary/  kanji/  hanviet/
│       │   └── grammar/  reading/  landing/
│       └── shared/ui/           # Component & tiện ích dùng chung
│
├── learJPN_BE/                  # Backend Spring Boot
│   ├── src/main/java/tranning/learnJPN/
│   │   ├── auth/  dashboard/  flashcards/  srs/  ai/
│   │   ├── vocabulary/  kanji/  hanviet/  grammar/  reading/
│   │   └── common/              # Config (CORS, Security, DataInitializer…)
│   ├── src/main/resources/seed/ # Dữ liệu từ vựng, Kanji, ngữ pháp (JSON)
│   └── seed-tools/              # Script Node.js sinh dữ liệu seed
│
├── deploy/                      # Nginx SSL, script backup DB
├── docker-compose.yml           # mysql + backend + web
├── docker-compose.prod.yml      # Bật HTTPS cho production
├── .env.example                 # Mẫu biến môi trường
└── DEPLOY.md                    # Hướng dẫn deploy VPS chi tiết
```

---

## 🚀 Cài đặt & chạy dự án

### Cách 1: Docker Compose (khuyến nghị)

Yêu cầu: **Docker Desktop**.

```powershell
Copy-Item .env.example .env
```

Mở `.env` và điền mật khẩu MySQL, `JWT_SECRET` (chuỗi ngẫu nhiên dài) và `GEMINI_API_KEY` (có thể để trống nếu chưa dùng trợ lý AI). Sau đó:

```powershell
docker compose up -d --build
```

Mở **http://localhost**. Xem log backend:

```powershell
docker compose logs -f backend
```

### Cách 2: Chạy từng phần khi phát triển

Yêu cầu: **Java 17**, **Node.js 20+**, **MySQL 8** chạy ở cổng `3306`.

**1. Backend**

```powershell
Copy-Item learJPN_BE/src/main/resources/application.properties.example learJPN_BE/src/main/resources/application.properties
```

Điền `spring.datasource.password`, `jwt.secret`, `gemini.api.key` trong file vừa tạo, rồi chạy:

```powershell
cd learJPN_BE; ./mvnw spring-boot:run
```

Backend chạy tại `http://localhost:8080`, tự tạo bảng (`ddl-auto=update`) và nạp dữ liệu seed lần đầu.

**2. Frontend**

```powershell
cd learnJPD_FE; npm install; npm run dev
```

Mở **http://localhost:5173**. Ở chế độ dev, frontend gọi API tại `http://localhost:8080/api` (đổi bằng biến `VITE_API_BASE`).

### ⚙️ Biến môi trường

| Biến | Ý nghĩa |
|---|---|
| `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `DB_ROOT_PASSWORD` | Thông tin MySQL |
| `JWT_SECRET` | Khóa ký JWT, chuỗi ngẫu nhiên đủ dài |
| `GEMINI_API_KEY` | Khóa Google Gemini cho trợ lý AI (để trống nếu không dùng) |
| `APP_CORS_ALLOWED_ORIGINS` | Domain được phép gọi API |
| `JAVA_OPTS` | Giới hạn RAM cho JVM (mặc định `-Xmx512m`) |

> ⚠️ Không commit file `.env` hay `application.properties` chứa khóa thật.

---

## 🔌 API chính

| Prefix | Chức năng |
|---|---|
| `/api/auth` | Đăng ký, đăng nhập (JWT) |
| `/api/home` | Dữ liệu dashboard: streak, XP, nhiệm vụ, lộ trình |
| `/api/srs` | Lấy thẻ đến hạn, chấm điểm ôn tập (FSRS) |
| `/api/flashcard-sets` | CRUD bộ thẻ, bộ thẻ cộng đồng, lưu bộ thẻ |
| `/api/vocabulary` | Tra cứu từ vựng theo bài / cấp độ / chủ đề |
| `/api/kanji` | Tra cứu Kanji |
| `/api/han-viet` | Quy luật & tra cứu âm Hán Việt |
| `/api/grammar` | Mẫu ngữ pháp |
| `/api/reading` | Bài đọc hiểu & câu hỏi |
| `/api/ai` | Trợ lý AI (Google Gemini) |

---

## ☁️ Triển khai

Dự án đã có sẵn cấu hình deploy lên VPS bằng **Docker + Nginx + Cloudflare (HTTPS)**:

```powershell
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

Xem hướng dẫn đầy đủ (chuẩn bị VPS, SSL, backup MySQL tự động) trong [DEPLOY.md](DEPLOY.md).

---

<div align="center">

Làm với ❤️ cho người Việt học tiếng Nhật · **頑張って！**

</div>
