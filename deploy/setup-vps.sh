#!/bin/bash
# ============================================
# Bees Medical - VPS Setup Script
# Ubuntu 24.04 - 95.130.227.92
# ============================================

set -e

echo "🐝 Bees Medical - VPS sozlash boshlandi..."

# 1. System update
echo "📦 Tizim yangilanmoqda..."
apt update && apt upgrade -y

# 2. Install Node.js 20 LTS
echo "📦 Node.js 20 o'rnatilmoqda..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt install -y nodejs
fi
echo "Node.js: $(node -v)"
echo "npm: $(npm -v)"

# 3. Install PostgreSQL
echo "📦 PostgreSQL o'rnatilmoqda..."
if ! command -v psql &> /dev/null; then
    apt install -y postgresql postgresql-contrib
fi
systemctl enable postgresql
systemctl start postgresql

# PostgreSQL user va database yaratish
echo "📦 Database sozlanmoqda..."
sudo -u postgres psql -c "ALTER USER postgres PASSWORD '2006';" 2>/dev/null || true
sudo -u postgres psql -c "CREATE DATABASE bees_medical;" 2>/dev/null || true
# PostgreSQL portni 5432 da qoldiramiz (VPS da default)

# 4. Install Nginx
echo "📦 Nginx o'rnatilmoqda..."
apt install -y nginx
systemctl enable nginx
systemctl start nginx

# 5. Install PM2
echo "📦 PM2 o'rnatilmoqda..."
npm install -g pm2
pm2 startup systemd -u root --hp /root

# 6. Install Certbot (SSL)
echo "📦 Certbot o'rnatilmoqda..."
apt install -y certbot python3-certbot-nginx

# 7. Create app directory
echo "📁 Papkalar yaratilmoqda..."
mkdir -p /var/www/bees-medical/backend
mkdir -p /var/www/bees-medical/frontend
mkdir -p /var/www/bees-medical/backend/logs

# 8. Firewall
echo "🔥 Firewall sozlanmoqda..."
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw allow 80
ufw allow 443
ufw --force enable

echo ""
echo "✅ VPS sozlash tugadi!"
echo "📌 Node.js: $(node -v)"
echo "📌 npm: $(npm -v)"
echo "📌 PostgreSQL: $(psql --version)"
echo "📌 Nginx: $(nginx -v 2>&1)"
echo "📌 PM2: $(pm2 -v)"
echo ""
echo "Keyingi qadam: deploy.sh ni ishga tushiring"
