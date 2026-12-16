#!/usr/bin/env bash
# Sao luu MySQL trong Docker, giu 14 ban gan nhat.
# Chay tu thu muc goc du an. Dat lich hang ngay (crontab -e):
#   0 3 * * * cd /opt/learnJPD && ./deploy/backup-db.sh >> backups/backup.log 2>&1
set -euo pipefail

cd "$(dirname "$0")/.."
set -a; . ./.env; set +a

mkdir -p backups
FILE="backups/${DB_NAME:-japanese_ai_platform}_$(date +%Y%m%d_%H%M%S).sql.gz"

docker compose exec -T -e MYSQL_PWD="$DB_ROOT_PASSWORD" mysql \
  mysqldump -u root --single-transaction --routines --default-character-set=utf8mb4 \
  "${DB_NAME:-japanese_ai_platform}" | gzip > "$FILE"

ls -1t backups/*.sql.gz | tail -n +15 | xargs -r rm --
echo "$(date '+%F %T') Da sao luu: $FILE"
