#!/usr/bin/env bash
# ติดตั้งหรืออัปเดต Dice Heroes บน Ubuntu/Debian:  sudo bash install.sh โดเมน.com
# รันซ้ำได้ทุกครั้งที่ต้องการอัปเดต ไม่แตะเว็บอื่นที่มีอยู่ในเครื่อง
#   ตัวเกม     /opt/dice-heroes/app    ห้องที่เล่นอยู่  /var/lib/dice-heroes    บริการ  dice-heroes (ฟังเฉพาะ 127.0.0.1)
#   หน้าเว็บ   ใช้ nginx หรือ Caddy ที่มีอยู่แล้ว ถ้ายังไม่มีจะติดตั้ง Caddy ให้ และขอใบรับรอง https ให้เอง
set -euo pipefail
DOMAIN="${1:-}"; PORT="${PORT:-8321}"; BRANCH="${BRANCH:-claude/serene-brahmagupta-xfqzgp}"
REPO="${REPO:-https://github.com/dirlenor/meridian-city.git}"; BASE=/opt/dice-heroes; APP=$BASE/app; NODE_V=v22.12.0
say(){ printf '\n\033[1;36m== %s\033[0m\n' "$*"; }; die(){ printf '\n\033[1;31mหยุด: %s\033[0m\n' "$*" >&2; exit 1; }

[ "$(id -u)" = 0 ] || die "ต้องใช้ sudo:  sudo bash install.sh โดเมน.com"
[[ "$DOMAIN" =~ ^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$ ]] || die "ใส่โดเมนด้วย (ตัวเล็ก ไม่มี https://) เช่น  sudo bash install.sh game.example.com"
[[ "$PORT" =~ ^[0-9]+$ ]] || die "PORT ต้องเป็นตัวเลข"
command -v apt-get >/dev/null && command -v systemctl >/dev/null || die "ตัวติดตั้งนี้ใช้กับ Ubuntu หรือ Debian เท่านั้น"
listener(){ ss -ltnpH "sport = :$1" 2>/dev/null | grep -o 'users:((".*' | cut -d'"' -f2 | sort -u | head -1 || true; }

say "ติดตั้งของที่ต้องใช้"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q; apt-get install -yq git curl ca-certificates xz-utils iproute2

if ! systemctl is-active -q dice-heroes && [ -n "$(ss -ltnH "sport = :$PORT")" ]; then die "พอร์ต $PORT มีโปรแกรมอื่นใช้อยู่ ลองใหม่ด้วย  sudo PORT=8322 bash install.sh $DOMAIN"; fi

# Node: ใช้ของเครื่องถ้าใหม่พอ ถ้าไม่ เก็บแยกไว้ในโฟลเดอร์ของเกม ไม่ไปเปลี่ยนรุ่นที่โปรแกรมอื่นใช้
NODE=$(command -v node || true)
if [ -z "$NODE" ] || [[ "$NODE" == /root/* || "$NODE" == /home/* ]] || [ "$("$NODE" -p 'process.versions.node.split(".")[0]')" -lt 18 ]; then
  NODE=$BASE/node/bin/node
  if [ ! -x "$NODE" ]; then
    say "ดาวน์โหลด Node.js $NODE_V"
    case "$(uname -m)" in x86_64) A=x64;; aarch64|arm64) A=arm64;; *) die "ไม่รองรับเครื่องแบบ $(uname -m)";; esac
    T=$(mktemp -d); F="node-$NODE_V-linux-$A.tar.xz"
    curl -fsSL "https://nodejs.org/dist/$NODE_V/$F" -o "$T/$F"; curl -fsSL "https://nodejs.org/dist/$NODE_V/SHASUMS256.txt" -o "$T/sums"
    (cd "$T" && grep " $F\$" sums | sha256sum -c -) || die "ไฟล์ Node.js ไม่สมบูรณ์ ลองรันใหม่"
    mkdir -p "$BASE/node"; tar -xJf "$T/$F" -C "$BASE/node" --strip-components=1 --no-same-owner; rm -rf "$T"
  fi
fi

say "ดาวน์โหลดเกม"
if [ -d "$APP/.git" ]; then git -C "$APP" fetch -q --depth 1 origin "$BRANCH"; git -C "$APP" checkout -q --detach FETCH_HEAD
else mkdir -p "$BASE"; git clone -q --depth 1 --branch "$BRANCH" "$REPO" "$APP"; fi

say "ตั้งบริการ"
id dice-heroes >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin dice-heroes
cat > /etc/systemd/system/dice-heroes.service <<EOF
[Unit]
Description=Dice Heroes
After=network.target
[Service]
User=dice-heroes
ExecStart=$NODE $APP/server.js
Environment=PORT=$PORT HOST=127.0.0.1 DATA=/var/lib/dice-heroes
StateDirectory=dice-heroes
Restart=always
RestartSec=2
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
MemoryMax=500M
[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload; systemctl enable -q dice-heroes; systemctl restart dice-heroes
for _ in $(seq 20); do curl -fs "http://127.0.0.1:$PORT/api/health" >/dev/null && break; sleep .5; done
curl -fs "http://127.0.0.1:$PORT/api/health" >/dev/null || { journalctl -u dice-heroes -n 20 --no-pager; die "เกมไม่ยอมเริ่ม ก๊อปข้อความข้างบนส่งให้ Claude ดูได้เลย"; }

if command -v ufw >/dev/null && [[ "$(ufw status)" == *"Status: active"* ]]; then ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null; fi

WEB=$(listener 80); [ -n "$WEB" ] || WEB=$(listener 443)
case "$WEB" in
 nginx)
  say "ต่อเข้ากับ nginx ที่มีอยู่"; C=/etc/nginx/conf.d/dice-heroes.conf
  if [ ! -f "$C" ]; then
   if grep -rqsE "server_name[^;]*[[:space:]]${DOMAIN}[[:space:];]" /etc/nginx/sites-enabled /etc/nginx/conf.d; then die "nginx มีเว็บที่ใช้โดเมน $DOMAIN อยู่แล้ว ใช้โดเมนย่อยแทน เช่น game.$DOMAIN"; fi
   cat > "$C" <<EOF
server {
  listen 80;
  server_name $DOMAIN;
  location / {
    proxy_pass http://127.0.0.1:$PORT;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_set_header Host \$host;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_buffering off;
    proxy_read_timeout 1h;
  }
}
EOF
   nginx -t || { rm -f "$C"; die "ตั้งค่า nginx ไม่ผ่าน ถอนออกให้แล้ว เว็บเดิมไม่กระทบ"; }
   systemctl reload nginx
  fi
  grep -q 'listen 443' "$C" || { apt-get install -yq certbot python3-certbot-nginx; certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos --register-unsafely-without-email --redirect || die "ขอ https ไม่สำเร็จ เช็กว่าโดเมนชี้มาที่ IP เครื่องนี้แล้ว จากนั้นรันคำสั่งเดิมอีกครั้ง"; };;
 caddy|"")
  C=/etc/caddy/Caddyfile
  if ! command -v caddy >/dev/null; then
   say "ติดตั้ง Caddy (หน้าเว็บและ https อัตโนมัติ)"; apt-get install -yq gnupg debian-keyring debian-archive-keyring apt-transport-https || apt-get install -yq gnupg
   curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
   curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt -o /etc/apt/sources.list.d/caddy-stable.list
   chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
   apt-get update -q; apt-get install -yq caddy; : > "$C"
  fi
  if ! grep -qxF "# dice-heroes $DOMAIN" "$C"; then
   cp "$C" "$C.before-dice-heroes"; printf '\n# dice-heroes %s\n%s {\n\treverse_proxy 127.0.0.1:%s\n}\n' "$DOMAIN" "$DOMAIN" "$PORT" >> "$C"
   caddy validate --config "$C" --adapter caddyfile >/dev/null 2>&1 || { cp "$C.before-dice-heroes" "$C"; die "ตั้งค่า Caddy ไม่ผ่าน คืนค่าเดิมให้แล้ว"; }
  fi
  systemctl enable -q caddy; systemctl reload-or-restart caddy;;
 *) die "เกมรันแล้วที่ 127.0.0.1:$PORT แต่พอร์ตเว็บมี $WEB ใช้อยู่ ต้องตั้งให้ $WEB ส่ง $DOMAIN มาที่พอร์ตนั้น บอก Claude ว่าใช้ $WEB ได้เลย";;
esac

say "รอหน้าเว็บ"
for _ in $(seq 20); do curl -fs --max-time 5 "https://$DOMAIN/api/health" >/dev/null && { say "เสร็จแล้ว เปิดเล่นได้ที่  https://$DOMAIN"; exit 0; }; sleep 3; done
printf '\nเกมรันแล้ว แต่ https://%s ยังเปิดไม่ได้\n- โดเมนต้องชี้ (A record) มาที่ IP: %s   ตอนนี้ชี้ไปที่: %s\n- เปิดพอร์ต 80 และ 443 ในหน้าควบคุม VPS ด้วย\nแก้แล้วรอสักครู่ แล้วรันคำสั่งเดิมอีกครั้ง\n' "$DOMAIN" "$(hostname -I)" "$(getent ahostsv4 "$DOMAIN" | awk '{print $1; exit}')"; exit 1
