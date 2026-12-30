# Dice Heroes

## ติดตั้งบน VPS (Ubuntu/Debian)

ชี้โดเมน (A record) มาที่ IP ของ VPS เปิดพอร์ต 80 กับ 443 แล้วรันบน VPS

```bash
curl -fsSL https://raw.githubusercontent.com/dirlenor/meridian-city/claude/serene-brahmagupta-xfqzgp/deploy/install.sh -o install.sh
sudo bash install.sh โดเมนของคุณ.com
```

รันคำสั่งที่สองซ้ำเมื่อต้องการอัปเดตเกม ดูบันทึก: `journalctl -u dice-heroes -n 50`
