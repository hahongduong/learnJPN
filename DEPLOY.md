# Hướng dẫn deploy learnJPD (Docker + VPS + Nginx + Cloudflare)

```
Người dùng ──HTTPS──> Cloudflare ──HTTPS (Origin Cert)──> VPS :443
                                                        └─ web (Nginx: React + /api proxy)
                                                             └─ backend (Spring Boot :8080)
                                                                  └─ mysql (volume mysql_data)
```

Các file liên quan:

| File | Vai trò |
|---|---|
| `docker-compose.yml` | 3 service `mysql`, `backend`, `web`, chạy HTTP cổng 80 |
| `docker-compose.prod.yml` | Bật HTTPS cổng 443 bằng chứng chỉ Cloudflare |
| `.env.example` | Mẫu biến môi trường (copy thành `.env`) |
| `learJPN_BE/Dockerfile` | Build Spring Boot → image JRE 17 |
| `learJPN_BE/src/main/resources/application-docker.properties` | Cấu hình đọc từ biến môi trường |
| `learnJPD_FE/Dockerfile`, `learnJPD_FE/nginx.conf` | Build React → Nginx |
| `deploy/nginx/ssl.conf` | Nginx HTTPS cho production |
| `deploy/backup-db.sh` | Sao lưu MySQL tự động |

---

## 0. Thử trên máy Windows trước (không bắt buộc)

```powershell
Copy-Item .env.example .env   # rồi sửa mật khẩu trong .env
docker compose up -d --build
```

Mở http://localhost. Xem log: `docker compose logs -f backend`. Dừng: `docker compose down`.

## 1. Chuẩn bị VPS (Ubuntu 22.04/24.04, khuyến nghị ≥ 2GB RAM)

```bash
# Đăng nhập lần đầu
ssh root@IP_VPS

# Tạo user riêng, cấp quyền sudo
adduser deploy && usermod -aG sudo deploy
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy

# Tường lửa: chỉ mở SSH, HTTP, HTTPS
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw enable

# Swap 2GB (tránh hết RAM khi build Maven)
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab

# Cài Docker
curl -fsSL https://get.docker.com | sh
usermod -aG docker deploy
```

Sau đó đăng nhập lại bằng `ssh deploy@IP_VPS`. Khi SSH key đã chạy ổn, tắt đăng nhập bằng mật khẩu:
sửa `/etc/ssh/sshd_config` thành `PasswordAuthentication no` và `PermitRootLogin no`, rồi chạy `sudo systemctl restart ssh`.

## 2. Đưa code lên VPS

```bash
sudo mkdir -p /opt/learnJPD && sudo chown deploy:deploy /opt/learnJPD
git clone https://github.com/<tai-khoan>/<repo>.git /opt/learnJPD
cd /opt/learnJPD
cp .env.example .env && nano .env
```

Điền mật khẩu mạnh vào `.env`. Tạo `JWT_SECRET` bằng `openssl rand -base64 48`.
`application.properties` không có trên Git, nhưng không sao: bản Docker dùng `application-docker.properties`.

## 3. Cloudflare + tên miền

1. Đăng ký Cloudflare (gói Free) → **Add a site** → nhập tên miền.
2. Ở nơi mua tên miền, đổi **nameserver** sang 2 nameserver Cloudflare cung cấp (chờ vài phút đến vài giờ).
3. **DNS** → thêm bản ghi:
   - `A` `@` → `IP_VPS` (Proxied, đám mây cam)
   - `A` `www` → `IP_VPS` (Proxied)
4. **SSL/TLS → Overview**: chọn **Full (strict)**.
5. **SSL/TLS → Origin Server → Create Certificate** (giữ mặc định, 15 năm). Lưu 2 khối nội dung:

```bash
mkdir -p deploy/nginx/certs
nano deploy/nginx/certs/origin.pem   # dán "Origin Certificate"
nano deploy/nginx/certs/origin.key   # dán "Private Key"
chmod 600 deploy/nginx/certs/origin.key
```

6. Nên bật: **SSL/TLS → Edge Certificates → Always Use HTTPS**.

## 4. Chạy

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose ps
docker compose logs -f backend    # chờ dòng "Started LearJpnApplication"
```

Lần đầu khởi động trên máy mới, MySQL nạp schema và dữ liệu trong
`database/learnjpd.sql` vào volume trống; backend sau đó tự tạo/cập nhật bảng
(`ddl-auto=update`) và chỉ nạp seed nếu bảng seed đang trống. File SQL là snapshot
tại thời điểm export; muốn chuyển dữ liệu mới hơn thì export lại và commit file này.
MySQL chỉ chạy file init khi volume chưa có dữ liệu. Với volume đang dùng, import thủ công:

```bash
docker compose exec -T mysql sh -c 'exec mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"' < database/learnjpd.sql
```

## 5. Cập nhật phiên bản mới

```bash
cd /opt/learnJPD
git pull
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker image prune -f
```

## 6. Sao lưu tự động

```bash
chmod +x deploy/backup-db.sh
crontab -e
# thêm dòng:
0 3 * * * cd /opt/learnJPD && ./deploy/backup-db.sh >> backups/backup.log 2>&1
```

Thỉnh thoảng nên tải bản backup về máy hoặc đẩy lên nơi lưu trữ khác, vì nếu VPS hỏng thì mất cả backup.

## Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Cloudflare báo lỗi 521/522 | VPS chưa mở cổng 443 (`ufw`), hoặc container `web` chưa chạy |
| Cloudflare báo lỗi 526 | Sai/thiếu file `origin.pem` / `origin.key`, hoặc chưa chạy bằng `docker-compose.prod.yml` |
| Lỗi 502 khi gọi `/api` | Backend chưa khởi động xong hoặc lỗi kết nối DB: `docker compose logs backend` |
| Backend bị kill (exit 137) | Thiếu RAM: thêm swap, giảm `-Xmx` trong `.env`, hoặc nâng VPS |
| Build Maven quá chậm/treo | VPS ít RAM: kiểm tra swap đã bật (`free -h`) |
