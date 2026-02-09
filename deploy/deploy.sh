#!/bin/bash
# ============================================
# Bees Medical - Deploy Script
# Lokal kompyuterdan VPS ga deploy
# ============================================

VPS_IP="95.130.227.92"
VPS_USER="root"
REMOTE_DIR="/var/www/bees-medical"

set -e

echo "🐝 Bees Medical - Deploy boshlandi..."

# 1. Backend build
echo "🔨 Backend build qilinmoqda..."
cd bees-medical
npm run build
cd ..

# 2. Frontend build
echo "🔨 Frontend build qilinmoqda..."
cd webapp
npm run build
cd ..

# 3. Upload backend
echo "📤 Backend yuklanmoqda..."
scp -r bees-medical/dist ${VPS_USER}@${VPS_IP}:${REMOTE_DIR}/backend/
scp -r bees-medical/node_modules ${VPS_USER}@${VPS_IP}:${REMOTE_DIR}/backend/
scp bees-medical/package.json ${VPS_USER}@${VPS_IP}:${REMOTE_DIR}/backend/
scp bees-medical/ecosystem.config.js ${VPS_USER}@${VPS_IP}:${REMOTE_DIR}/backend/
scp deploy/.env.production ${VPS_USER}@${VPS_IP}:${REMOTE_DIR}/backend/.env

# 4. Upload frontend
echo "📤 Frontend yuklanmoqda..."
scp -r webapp/dist/* ${VPS_USER}@${VPS_IP}:${REMOTE_DIR}/frontend/

# 5. Upload nginx config
echo "📤 Nginx config yuklanmoqda..."
scp deploy/nginx-bees.conf ${VPS_USER}@${VPS_IP}:/etc/nginx/sites-available/bees-medical

# 6. Remote setup
echo "⚙️ VPS da sozlash..."
ssh ${VPS_USER}@${VPS_IP} << 'REMOTE_COMMANDS'
    # Nginx enable
    ln -sf /etc/nginx/sites-available/bees-medical /etc/nginx/sites-enabled/
    rm -f /etc/nginx/sites-enabled/default
    nginx -t && systemctl reload nginx
    
    # PM2 restart
    cd /var/www/bees-medical/backend
    pm2 delete bees-medical 2>/dev/null || true
    pm2 start ecosystem.config.js --env production
    pm2 save
    
    echo "✅ Deploy tugadi!"
    echo "🌐 http://95.130.227.92"
    echo "📡 API: http://95.130.227.92/api"
    echo "📚 Docs: http://95.130.227.92/api/docs"
REMOTE_COMMANDS

echo ""
echo "✅ Deploy muvaffaqiyatli tugadi!"
echo "🌐 Sayt: http://95.130.227.92"
