# CI/CD Sozlash

## GitHub Secrets

GitHub repository'da quyidagi secrets'larni sozlang:

**Settings → Secrets and variables → Actions → New repository secret**

| Secret Name | Value | Tavsif |
|-------------|-------|--------|
| `SERVER_HOST` | `138.249.7.238` | Server IP manzili |
| `SERVER_USERNAME` | `root` | SSH username |
| `SERVER_PORT` | `22` | SSH port |
| `SERVER_SSH_KEY` | `-----BEGIN OPENSSH...` | SSH private key |

## SSH Key Yaratish

Agar SSH key yo'q bo'lsa:

### 1. Lokal kompyuterda key yaratish:
```bash
ssh-keygen -t ed25519 -C "github-actions-deploy"
```

### 2. Public key'ni serverga qo'shish:
```bash
# Serverda
cat >> ~/.ssh/authorized_keys << 'EOF'
<public_key_content>
EOF
```

### 3. Private key'ni GitHub secret'ga qo'shish:
- `SERVER_SSH_KEY` secret'iga private key'ning to'liq matnini qo'shing
- `-----BEGIN OPENSSH PRIVATE KEY-----` dan boshlab `-----END OPENSSH PRIVATE KEY-----` gacha

## Workflow

CI/CD pipeline quyidagi bosqichlarni bajaradi:

1. ✅ **Checkout** - Kodni olish
2. ✅ **Setup Node.js** - Node.js 20 o'rnatish
3. ✅ **Install dependencies** - `npm ci` 
4. ✅ **Build** - `npm run build`
5. ✅ **Test** - Testlarni ishga tushirish (agar mavjud bo'lsa)
6. ✅ **Deploy** - Serverga SSH orqali deploy

## Qo'lda Deploy

Agar CI/CD ishlamasa, qo'lda deploy:

```bash
# Serverda
cd ~/bees.uz
git pull origin main
npm ci --production
npm run build
pm2 restart bees-medical --update-env
pm2 save
```

## Trigger

Pipeline `main` branch'ga har qanday push bo'lganda avtomatik ishga tushadi.

```yaml
on:
  push:
    branches:
      - main
```
