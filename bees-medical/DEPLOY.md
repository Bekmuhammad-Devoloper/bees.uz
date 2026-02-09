# 🚀 Ubuntu 24.04 Serverga Deploy Qilish

## 📋 Talab qilinadigan dasturlar

- Ubuntu 24.04 LTS Server
- Node.js 20+
- PostgreSQL 16
- Nginx
- PM2
- Git

---

## 1️⃣ Serverni yangilash

```bash
sudo apt update && sudo apt upgrade -y
```

## 2️⃣ Node.js o'rnatish (v20 LTS)

```bash
# NodeSource repository qo'shish
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# Node.js o'rnatish
sudo apt install -y nodejs

# Versiyani tekshirish
node -v
npm -v
```

## 3️⃣ PostgreSQL o'rnatish

```bash
# PostgreSQL o'rnatish
sudo apt install -y postgresql postgresql-contrib

# PostgreSQL xizmatini ishga tushirish
sudo systemctl start postgresql
sudo systemctl enable postgresql

# PostgreSQL ga kirish
sudo -u postgres psql

# Database va user yaratish (psql ichida)
CREATE USER bees_user WITH PASSWORD 'your_secure_password';
CREATE DATABASE bees_medical OWNER bees_user;
GRANT ALL PRIVILEGES ON DATABASE bees_medical TO bees_user;
\q
```

## 4️⃣ Git o'rnatish va Loyihani klonlash

```bash
# Git o'rnatish
sudo apt install -y git

# Loyiha uchun papka yaratish
sudo mkdir -p /var/www
cd /var/www

# Repositoryni klonlash
sudo git clone https://github.com/Bekmuhammad-Devoloper/bees.uz.git
cd bees.uz

# Foydalanuvchiga huquq berish
sudo chown -R $USER:$USER /var/www/bees.uz
```

## 5️⃣ Loyihani sozlash

```bash
# Dependencies o'rnatish
npm install

# Production build
npm run build

# .env fayl yaratish
nano .env
```

### .env fayl mazmuni:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=bees_user
DB_PASSWORD=your_secure_password
DB_NAME=bees_medical

# JWT
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
JWT_EXPIRES_IN=7d

# App
PORT=3000
NODE_ENV=production

# SMS (agar kerak bo'lsa)
SMS_API_KEY=your_sms_api_key
SMS_API_URL=https://sms-provider.com/api
```

## 6️⃣ PM2 o'rnatish va loyihani ishga tushirish

```bash
# PM2 global o'rnatish
sudo npm install -g pm2

# Loyihani PM2 orqali ishga tushirish
pm2 start dist/main.js --name "bees-medical"

# PM2 ni system startup ga qo'shish
pm2 startup systemd
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER --hp /home/$USER

# Holatni saqlash
pm2 save

# Statusni tekshirish
pm2 status
pm2 logs bees-medical
```

## 7️⃣ Nginx o'rnatish va sozlash

```bash
# Nginx o'rnatish
sudo apt install -y nginx

# Konfiguratsiya fayl yaratish
sudo nano /etc/nginx/sites-available/bees-medical
```

### Nginx konfiguratsiyasi:

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    # Yoki IP manzil: server_name 123.456.789.0;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }
}
```

```bash
# Konfiguratsiyani faollashtirish
sudo ln -s /etc/nginx/sites-available/bees-medical /etc/nginx/sites-enabled/

# Default konfiguratsiyani o'chirish
sudo rm /etc/nginx/sites-enabled/default

# Nginx konfiguratsiyasini tekshirish
sudo nginx -t

# Nginx ni qayta ishga tushirish
sudo systemctl restart nginx
sudo systemctl enable nginx
```

## 8️⃣ Firewall sozlash (UFW)

```bash
# UFW ni faollashtirish
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable

# Statusni tekshirish
sudo ufw status
```

## 9️⃣ SSL sertifikat o'rnatish (Let's Encrypt)

```bash
# Certbot o'rnatish
sudo apt install -y certbot python3-certbot-nginx

# SSL sertifikat olish
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Avtomatik yangilashni tekshirish
sudo certbot renew --dry-run
```

---

## 🔧 Foydali buyruqlar

### PM2 buyruqlari:
```bash
pm2 status              # Barcha jarayonlar holati
pm2 logs bees-medical   # Loglarni ko'rish
pm2 restart bees-medical # Qayta ishga tushirish
pm2 stop bees-medical   # To'xtatish
pm2 delete bees-medical # O'chirish
pm2 monit               # Real-time monitoring
```

### Yangilash (Update):
```bash
cd /var/www/bees.uz
git pull origin main
npm install
npm run build
pm2 restart bees-medical
```

### PostgreSQL:
```bash
sudo -u postgres psql -d bees_medical  # Database ga kirish
\dt                                     # Jadvallar ro'yxati
\q                                      # Chiqish
```

### Loglar:
```bash
pm2 logs bees-medical --lines 100      # PM2 loglar
sudo tail -f /var/log/nginx/error.log  # Nginx error log
sudo tail -f /var/log/nginx/access.log # Nginx access log
```

---

## 🔒 Xavfsizlik tavsiyalari

1. **Kuchli parollar** ishlating
2. **SSH kalitlari** orqali kirish (parol o'rniga)
3. **Fail2ban** o'rnating: `sudo apt install fail2ban`
4. **Regular backup** qiling
5. **Environment variables** ni `.env` faylda saqlang
6. `.env` faylni `.gitignore` ga qo'shing

---

## 📱 API manzillari

Serverga deploy qilgandan so'ng:

- **API Base URL:** `https://your-domain.com/api`
- **Swagger Docs:** `https://your-domain.com/api/docs`

---

## ❓ Muammolar va yechimlari

### Port band bo'lsa:
```bash
sudo lsof -i :3000
sudo kill -9 <PID>
```

### Permission xatolik:
```bash
sudo chown -R $USER:$USER /var/www/bees.uz
```

### Database ulanish xatosi:
```bash
# PostgreSQL holatini tekshirish
sudo systemctl status postgresql

# pg_hba.conf ni tekshirish
sudo nano /etc/postgresql/16/main/pg_hba.conf
# local all all md5 qatorini qo'shing

sudo systemctl restart postgresql
```

### PM2 xotira muammosi:
```bash
pm2 restart bees-medical --max-memory-restart 500M
```

---

## 📞 Yordam

Muammolar bo'lsa: [@Bekmuhammad-Devoloper](https://github.com/Bekmuhammad-Devoloper)
