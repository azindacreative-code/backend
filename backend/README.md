# Backend — GoodVilla

Layanan backend untuk aplikasi **GoodVilla** - platform penyewaan villa modern dan terpercaya. Backend ini menyediakan API RESTful yang mengelola data villa, pemesanan, pengguna, dan transaksi. Dibangun dengan **Node.js + TypeScript** untuk performa tinggi dan type safety, serta menggunakan **pnpm** sebagai package manager.

**Fitur Utama:**
- 🏠 Manajemen data villa dan ketersediaan
- 📅 Sistem pemesanan dan reservasi
- 👤 Autentikasi & otorisasi pengguna
- 💳 Integrasi pembayaran
- 🔍 Pencarian dan filter villa
- 📊 Dashboard admin & analitik

> **Status saat ini:** proyek masih berupa _scaffold_. `src/main.ts` dan
> `src/reposi/` masih kosong — struktur di bawah ini adalah kerangka yang akan
> diisi seiring pengembangan.

## Prasyarat

- **Node.js** (versi LTS terbaru, minimal v18.0.0)
- **pnpm** `>= 10.26.2` (lihat `package.json` → `packageManager`)
- **Database** (PostgreSQL / MySQL / MongoDB - sesuaikan dengan pilihan)
- **Redis** (untuk caching & session management - opsional)

```bash
# cek versi
node -v
pnpm -v
```

## Quick Start

```bash
# 1. Clone repository
git clone <repo-url>
cd backend

# 2. Install dependencies
pnpm install

# 3. Setup environment
cp .env.example .env
# Edit .env dengan konfigurasi lokal Anda

# 4. Setup database
pnpm db:migrate

# 5. Jalankan development server
pnpm dev
```

Server akan berjalan di `http://localhost:3000`

## Instalasi

Pastikan Anda sudah di dalam folder `backend`:

```bash
# install semua dependencies
pnpm install

# atau update jika sudah ada
pnpm install --frozen-lockfile
```

Setelah instalasi selesai, verifikasi dengan:
```bash
pnpm list
```

## Konfigurasi Environment

Salin file contoh environment, lalu isi nilainya sesuai kebutuhan:

```bash
cp .env.example .env
```

Variabel yang tersedia (lihat `.env.example`):

| Variabel      | Tipe   | Keterangan                                              | Contoh / Default        |
| ------------- | ------ | ------------------------------------------------------- | ----------------------- |
| `PORT`        | number | Port tempat server mendengarkan permintaan.             | `3000`                  |
| `NODE_ENV`    | string | Mode runtime: `development` \| `production` \| `test`.  | `development`           |
| `DATABASE_URL`| string | String koneksi database (sesuaikan dengan provider DB). | _(kosong - required)_   |
| `CORS_ORIGIN` | string | Origin frontend yang diizinkan mengakses API.           | `http://localhost:3031` |
| `JWT_SECRET`  | string | Secret key untuk signing JWT token.                     | _(kosong - required)_   |
| `REDIS_URL`   | string | URL koneksi Redis (opsional untuk caching).             | _(kosong)_              |

> **⚠️ Catatan Keamanan:**
> - File `.env` **tidak** di-commit (sudah masuk `.gitignore`). 
> - Jangan pernah menaruh secret/password di `.env.example`.
> - Gunakan `.env.local` untuk development secrets lokal Anda.

## Menjalankan Server

### Development

Jalankan server dalam mode development dengan auto-reload:

```bash
pnpm dev
```

Server akan berjalan di `http://localhost:3000` dan otomatis reload saat ada perubahan file.

### Production

Build ke JavaScript terlebih dahulu:

```bash
# compile TypeScript ke JavaScript (output: dist/)
pnpm build

# menjalankan hasil build
pnpm start
```

### Script npm yang Tersedia

| Script | Deskripsi |
| --- | --- |
| `pnpm dev` | Jalankan server development dengan watch mode |
| `pnpm build` | Compile TypeScript ke JavaScript |
| `pnpm start` | Jalankan production build |
| `pnpm test` | Jalankan unit tests |
| `pnpm lint` | Check code style dengan ESLint |
| `pnpm format` | Format code dengan Prettier |
| `pnpm db:migrate` | Jalankan database migrations |
| `pnpm db:seed` | Seed database dengan data dummy |

> **Note:** Script ini akan ditambahkan sepenuhnya di `package.json` seiring pengembangan.

## Struktur Proyek

```
backend/
├── .env.example              # contoh variabel environment
├── .env.local                # local environment (tidak di-commit)
├── .gitignore                # abaikan node_modules, dist, .env
├── .eslintrc.json            # konfigurasi ESLint
├── .prettierrc                # konfigurasi Prettier
├── tsconfig.json             # konfigurasi TypeScript
├── package.json              # metadata & script pnpm
├── pnpm-lock.yaml            # dependency lock file
└── src/
    ├── main.ts               # entry point aplikasi
    ├── config/               # konfigurasi aplikasi
    │   └── database.ts       # setup database connection
    ├── routes/               # API routes
    │   ├── villas.ts         # endpoints untuk villa
    │   ├── bookings.ts       # endpoints untuk pemesanan
    │   └── users.ts          # endpoints untuk user
    ├── controllers/          # business logic handler
    │   ├── villaController.ts
    │   ├── bookingController.ts
    │   └── userController.ts
    ├── services/             # domain logic & utilities
    │   ├── villaService.ts
    │   ├── bookingService.ts
    │   └── authService.ts
    ├── middleware/           # express middleware
    │   ├── auth.ts           # JWT verification
    │   ├── errorHandler.ts   # global error handling
    │   └── cors.ts           # CORS configuration
    ├── models/               # data models / schemas
    │   ├── Villa.ts
    │   ├── Booking.ts
    │   └── User.ts
    ├── repositories/         # data access layer (reposi)
    │   ├── villaRepository.ts
    │   ├── bookingRepository.ts
    │   └── userRepository.ts
    ├── types/                # TypeScript interfaces
    │   └── index.ts
    ├── utils/                # utility functions
    │   ├── logger.ts
    │   └── validators.ts
    └── migrations/           # database migrations
        └── 001_initial.ts
```

## Catatan Integrasi

### Frontend Integration
- Frontend (Vue 3 + Vite) berjalan di `http://localhost:3031`, sehingga `CORS_ORIGIN` sudah diarahkan ke alamat tersebut agar request API dari frontend diizinkan.
- API base URL di frontend harus mengarah ke `http://localhost:3000/api`

### Database Setup
- Koneksi data dikelola melalui `DATABASE_URL` di `.env`
- Pastikan database sudah siap sebelum menjalankan server
- Jalankan migrations: `pnpm db:migrate`
- Seed data dummy (opsional): `pnpm db:seed`

### Authentication
- Sistem autentikasi menggunakan JWT (JSON Web Token)
- Token disimpan di localStorage client-side
- Refresh token untuk keamanan lebih (implementasi pending)
- Endpoint login: `POST /api/auth/login`
- Endpoint register: `POST /api/auth/register`

## API Endpoints

### Authentication
```
POST   /api/auth/register          # Register user baru
POST   /api/auth/login             # Login & dapatkan token
POST   /api/auth/logout            # Logout
POST   /api/auth/refresh           # Refresh JWT token
```

### Villas
```
GET    /api/villas                 # Daftar semua villa
GET    /api/villas?page=1&limit=10 # Dengan pagination
GET    /api/villas/:id             # Detail villa tertentu
POST   /api/villas                 # Tambah villa (admin)
PUT    /api/villas/:id             # Edit villa (admin)
DELETE /api/villas/:id             # Hapus villa (admin)
```

### Bookings
```
GET    /api/bookings               # Daftar pemesanan (user/admin)
GET    /api/bookings/:id           # Detail pemesanan
POST   /api/bookings               # Buat pemesanan baru
PUT    /api/bookings/:id           # Update pemesanan (user/admin)
DELETE /api/bookings/:id           # Batalkan pemesanan
```

### Users
```
GET    /api/users/:id              # Profile user
PUT    /api/users/:id              # Update profile
GET    /api/users/:id/bookings     # Riwayat pemesanan user
```

## Development Guidelines

### Code Style
- Ikuti convention TypeScript strict mode
- Gunakan ESLint untuk linting: `pnpm lint`
- Gunakan Prettier untuk formatting: `pnpm format`
- Pre-commit hooks otomatis jalankan lint & format

### Best Practices
- Pisahkan business logic (services) dari route handlers (controllers)
- Gunakan repository pattern untuk akses data
- Error handling dengan custom error classes
- Validasi input di middleware sebelum masuk controller
- Dokumentasi function dengan JSDoc comments
- Async/await untuk operasi asynchronous

### Testing
```bash
# Jalankan semua tests
pnpm test

# Watch mode
pnpm test:watch

# Coverage report
pnpm test:coverage
```

## Deployment

### Staging
```bash
# Build & deploy ke staging server
pnpm build
# Copy .env.staging ke .env
# Push ke branch staging atau deploy manual
```

### Production
```bash
# Build dengan optimasi
NODE_ENV=production pnpm build

# Setup di production server:
# 1. Copy .env.production
# 2. Setup database & migrations
# 3. Run start script dengan process manager (PM2/systemd)
pnpm start
```

Gunakan process manager seperti PM2 untuk mengelola aplikasi:
```bash
pm2 start dist/main.js --name "goodvilla-backend"
pm2 save
pm2 startup
```

## Troubleshooting

### Port sudah digunakan
```bash
# Ganti port di .env
PORT=3001

# Atau kill process yang menggunakan port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac:
lsof -i :3000
kill -9 <PID>
```

### Database connection error
- Verifikasi `DATABASE_URL` di `.env`
- Pastikan database server sudah running
- Cek credentials & host address
- Untuk PostgreSQL: `psql -U username -h localhost -d database_name`

### TypeScript compilation error
```bash
# Clear cache
rm -rf dist/
pnpm build
```

### Module not found
```bash
# Clear node_modules & reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

## Performance Optimization

- Implementasi caching dengan Redis untuk data yang jarang berubah
- Gunakan database indexing untuk query yang sering diakses
- Implement rate limiting untuk API endpoints
- Gzip compression untuk response
- Load balancing untuk multi-instance deployment
- CDN untuk static files & assets

## Security Considerations

- ✅ Gunakan HTTPS di production
- ✅ Validasi & sanitasi semua input user
- ✅ Implement CORS dengan benar
- ✅ Gunakan helmet middleware untuk security headers
- ✅ Rate limiting & DDoS protection
- ✅ Jangan expose sensitive data di error responses
- ✅ Regular security updates untuk dependencies
- ✅ Keep `.env` secrets aman & tidak di-commit

## Contributing

1. Fork repository
2. Buat feature branch: `git checkout -b feature/nama-fitur`
3. Commit changes: `git commit -m "feat: deskripsi fitur"`
4. Push ke branch: `git push origin feature/nama-fitur`
5. Buat Pull Request dengan deskripsi yang jelas

### Commit Message Convention
- `feat:` untuk fitur baru
- `fix:` untuk bug fixes
- `refactor:` untuk code refactoring
- `docs:` untuk dokumentasi
- `test:` untuk penambahan tests
- `chore:` untuk maintenance tasks

## Resources & References

- [Node.js Documentation](https://nodejs.org/docs/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Express.js Guide](https://expressjs.com/)
- [RESTful API Best Practices](https://restfulapi.net/)
- Project Issues & Discussions di GitHub

## License

Proprietary - GoodVilla © 2026

## Docker Setup (Optional)

Untuk development & deployment dengan Docker:

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .

RUN pnpm build

EXPOSE 3000

CMD ["pnpm", "start"]
```

```bash
# Build & run dengan Docker
docker build -t goodvilla-backend .
docker run -p 3000:3000 --env-file .env goodvilla-backend

# Atau dengan docker-compose
docker compose up -d
```

Lihat `docker-compose.yml` untuk setup dengan database & Redis.

## Database Setup Details

### PostgreSQL Setup
```sql
-- Create database
CREATE DATABASE goodvilla_dev;
CREATE DATABASE goodvilla_test;

-- Create user
CREATE USER goodvilla_user WITH PASSWORD 'strong_password';
ALTER ROLE goodvilla_user SET client_encoding TO 'utf8';
ALTER ROLE goodvilla_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE goodvilla_user SET default_transaction_deferrable TO on;
ALTER ROLE goodvilla_user SET default_transaction_read_uncommitted TO off;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE goodvilla_dev TO goodvilla_user;
GRANT ALL PRIVILEGES ON DATABASE goodvilla_test TO goodvilla_user;
```

Connection string:
```
DATABASE_URL=postgresql://goodvilla_user:strong_password@localhost:5432/goodvilla_dev
```

### MySQL Setup
```sql
CREATE DATABASE goodvilla_dev;
CREATE DATABASE goodvilla_test;
CREATE USER 'goodvilla_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON goodvilla_dev.* TO 'goodvilla_user'@'localhost';
GRANT ALL PRIVILEGES ON goodvilla_test.* TO 'goodvilla_user'@'localhost';
FLUSH PRIVILEGES;
```

Connection string:
```
DATABASE_URL=mysql://goodvilla_user:strong_password@localhost:3306/goodvilla_dev
```

## API Documentation

Dokumentasi API lengkap tersedia di:
- **Swagger/OpenAPI**: `http://localhost:3000/api/docs` (setelah endpoint swagger ditambahkan)
- **Postman Collection**: Download dari repository `/docs/postman-collection.json`
- **API Spec**: `/docs/api-spec.yaml`

### Response Format

Semua API response mengikuti format standar:

**Success Response (200, 201)**
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Operation successful"
}
```

**Error Response (4xx, 5xx)**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "details": { /* optional additional details */ }
  }
}
```

## Error Codes Reference

| Code | HTTP | Keterangan |
| --- | --- | --- |
| `VALIDATION_ERROR` | 400 | Input validation gagal |
| `UNAUTHORIZED` | 401 | Tidak authenticated atau token invalid |
| `FORBIDDEN` | 403 | User tidak punya akses ke resource |
| `NOT_FOUND` | 404 | Resource tidak ditemukan |
| `CONFLICT` | 409 | Resource sudah ada / conflict data |
| `UNPROCESSABLE_ENTITY` | 422 | Request format benar tapi semantic error |
| `TOO_MANY_REQUESTS` | 429 | Rate limit exceeded |
| `INTERNAL_SERVER_ERROR` | 500 | Server error tidak terduga |
| `SERVICE_UNAVAILABLE` | 503 | Service temporary unavailable |

## Logging & Monitoring

### Logger Setup
```typescript
// Gunakan structured logging
logger.info('User login', { userId, timestamp })
logger.warn('High response time', { duration: 5000 })
logger.error('Database connection failed', { error: err })
```

### Monitoring Tools
- **Prometheus**: Metrics collection di `/metrics`
- **Grafana**: Visualization dashboard
- **ELK Stack**: Centralized logging (Elasticsearch, Logstash, Kibana)
- **Sentry**: Error tracking & reporting

Setup environment variables:
```
SENTRY_DSN=https://...
LOG_LEVEL=info
LOG_FORMAT=json
```

## Environment Variables Template

```bash
# Server Configuration
PORT=3000
NODE_ENV=development
APP_NAME=GoodVilla Backend
APP_VERSION=1.0.0

# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/goodvilla_dev
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=10

# Redis Configuration (Optional)
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=
REDIS_TTL=3600

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRY=7d
JWT_REFRESH_SECRET=your_refresh_token_secret
JWT_REFRESH_EXPIRY=30d

# CORS Configuration
CORS_ORIGIN=http://localhost:3031
CORS_METHODS=GET,POST,PUT,DELETE,PATCH,OPTIONS
CORS_CREDENTIALS=true

# Email Configuration (if needed)
EMAIL_SERVICE=gmail
EMAIL_USER=noreply@goodvilla.com
EMAIL_PASSWORD=app_specific_password
EMAIL_FROM=GoodVilla <noreply@goodvilla.com>

# Payment Gateway (if integrated)
PAYMENT_GATEWAY=stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLIC_KEY=pk_test_...

# Cloud Storage (if needed)
CLOUD_STORAGE=aws
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=goodvilla-assets
AWS_REGION=us-east-1

# Third-party Services
GOOGLE_MAPS_API_KEY=
WEATHER_API_KEY=

# Monitoring & Analytics
SENTRY_DSN=
LOG_LEVEL=info
ANALYTICS_ID=

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100

# Session Configuration
SESSION_SECRET=random_session_secret_key
SESSION_TIMEOUT=1800000
```

## Frequently Asked Questions (FAQ)

### Q: Bagaimana cara setup database lokal?
**A:** 
1. Install PostgreSQL / MySQL
2. Buat database baru untuk development
3. Set `DATABASE_URL` di `.env`
4. Jalankan `pnpm db:migrate`

### Q: Bagaimana cara generate JWT secret?
**A:** 
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Q: Bisakah jalankan test tanpa database real?
**A:** Ya, gunakan mock/stub di test files atau setup in-memory database untuk testing.

### Q: Gimana cara debugging?
**A:**
```bash
# Dengan Node debugger
node --inspect dist/main.js

# Atau dengan VS Code debugger (setup .vscode/launch.json)
```

### Q: Port 3000 sudah digunakan, bagaimana?
**A:** Ubah `PORT` di `.env` atau kill process yang menggunakan port tersebut (lihat Troubleshooting section).

### Q: Bagaimana setup HTTPS di development?
**A:** Generate self-signed certificate:
```bash
openssl req -x509 -newkey rsa:4096 -nodes -out cert.pem -keyout key.pem -days 365
```

### Q: Ada cara auto-reload tanpa `pnpm dev`?
**A:** Setup nodemon di `package.json` scripts atau gunakan `pnpm dev` yang sudah menggunakan watch mode.

## Architecture Overview

```
┌─────────────────┐
│   Frontend      │
│  (Vue 3 + Vite) │
└────────┬────────┘
         │ HTTP/REST
         ▼
┌─────────────────────────────────┐
│   API Layer (Express.js)        │
│  ├─ Routes                      │
│  ├─ Controllers                 │
│  └─ Middleware (Auth, CORS)     │
└────────┬────────────────────────┘
         │
    ┌────┴────────────────┬─────────────┐
    ▼                     ▼             ▼
┌─────────────┐  ┌──────────────┐  ┌─────────┐
│  Services   │  │ Repositories │  │  Models │
│  (Business  │  │  (Data       │  │ (Schema)│
│   Logic)    │  │   Access)    │  │         │
└─────────────┘  └──────────────┘  └─────────┘
                        │
                   ┌────▼────┐
                   │ Database │
                   │(PostgreSQL)
                   └──────────┘
```

## Performance Benchmarks

Target performance metrics untuk production:
- **API Response Time**: < 200ms (95th percentile)
- **Database Query**: < 100ms (untuk queries standard)
- **Throughput**: Minimum 1000 req/sec per instance
- **Error Rate**: < 0.1%
- **Availability**: 99.9% uptime

## Version History

| Version | Date | Changes |
| --- | --- | --- |
| 1.0.0 | TBA | Initial release - Core villa rental features |
| 0.2.0 | TBA | Beta - Payment integration |
| 0.1.0 | 2026-10-31 | Alpha - Project scaffold & setup |

## Support & Contact

- 📧 Email: dev@goodvilla.com
- 💬 Slack: #backend-development
- 🐛 Issues: [GitHub Issues](https://github.com/goodvilla/backend/issues)
- 📋 Documentation: [Wiki](https://github.com/goodvilla/backend/wiki)
- 📞 Emergency: On-call rotation via PagerDuty

## Acknowledgments

Developed by the GoodVilla Engineering Team with ❤️

## Quick Links

- **Repository**: [github.com/goodvilla/backend](https://github.com/goodvilla/backend)
- **Issue Tracker**: [Issues](https://github.com/goodvilla/backend/issues)
- **Pull Requests**: [PRs](https://github.com/goodvilla/backend/pulls)
- **Project Board**: [Roadmap](https://github.com/orgs/goodvilla/projects/1)
- **API Status**: [Status Page](https://status.goodvilla.com)
- **Frontend Repo**: [github.com/goodvilla/frontend](https://github.com/goodvilla/frontend)

## Development Team

**Backend Maintainers:**
- Lead: Backend Team Lead
- Contributors: Open for contributions!

**Team Channels:**
- Slack: [#backend-development](slack://channel)
- Discord: [GoodVilla Dev Server](https://discord.gg/goodvilla)
- Email: backend@goodvilla.com

## Getting Help

Cara terbaik untuk mendapatkan help:

1. **Check Documentation** - Lihat README ini terlebih dahulu
2. **Search Issues** - Apakah ada issue yang sama sudah ada?
3. **Ask in Slack** - Tanya di #backend-development channel
4. **Create Issue** - Jika belum ada, buat issue baru dengan template yang sesuai
5. **Discuss** - Gunakan Discussions untuk pertanyaan umum

## Quick Debugging Tips

### Enable Debug Logging
```bash
DEBUG=* pnpm dev
# atau spesifik module
DEBUG=app:* pnpm dev
```

### Inspect Database
```bash
# PostgreSQL
psql -U goodvilla_user -d goodvilla_dev

# MySQL
mysql -u goodvilla_user -p goodvilla_dev
```

### Check Network Traffic
```bash
# Lihat semua request ke API
curl -v http://localhost:3000/api/villas

# Dengan formatted JSON output
curl http://localhost:3000/api/villas | jq
```

### View Logs
```bash
# Terbaru 100 lines
tail -n 100 logs/app.log

# Real-time log streaming
tail -f logs/app.log

# Filter by error level
grep "ERROR" logs/app.log
```

## Code Examples

### Creating a New API Endpoint

```typescript
// 1. Define route (src/routes/example.ts)
import express from 'express';
import { getExample } from '../controllers/exampleController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();
router.get('/examples', authenticateToken, getExample);
export default router;

// 2. Create controller (src/controllers/exampleController.ts)
import { Request, Response } from 'express';
import * as exampleService from '../services/exampleService';

export async function getExample(req: Request, res: Response) {
  try {
    const data = await exampleService.fetchExamples();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error });
  }
}

// 3. Create service (src/services/exampleService.ts)
import * as exampleRepository from '../repositories/exampleRepository';

export async function fetchExamples() {
  return await exampleRepository.getAll();
}

// 4. Create repository (src/repositories/exampleRepository.ts)
import { db } from '../config/database';

export async function getAll() {
  return await db.query('SELECT * FROM examples');
}
```

### Writing a Test

```typescript
// src/__tests__/example.test.ts
import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import app from '../main';

describe('Example API', () => {
  it('should get examples', async () => {
    const response = await request(app)
      .get('/api/examples')
      .set('Authorization', `Bearer ${testToken}`);
    
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });
});
```

### Using Middleware

```typescript
// Custom middleware example
export function customMiddleware(req, res, next) {
  // Process request
  console.log(`${req.method} ${req.path}`);
  
  // Call next middleware
  next();
}

// Apply in main.ts
app.use(customMiddleware);
```

## Git Workflow

### Feature Development
```bash
# 1. Create new branch
git checkout -b feature/add-villa-rating

# 2. Make changes
# ... edit files ...

# 3. Commit dengan meaningful message
git add .
git commit -m "feat: add villa rating system"

# 4. Push ke remote
git push -u origin feature/add-villa-rating

# 5. Create Pull Request
# Go to GitHub dan buat PR dari branch ke main
```

### Branch Naming Convention
- `feature/` - Fitur baru
- `bugfix/` - Bug fix
- `hotfix/` - Emergency fix untuk production
- `refactor/` - Code refactoring
- `docs/` - Documentation updates
- `test/` - Test addition/update

Contoh: `feature/add-payment-gateway`, `bugfix/fix-villa-search`

## Common Issues & Solutions

### Issue: Port 3000 already in use
```bash
# Windows - Find and kill process
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :3000
kill -9 <PID>

# Alternative: Change port in .env
PORT=3001 pnpm dev
```

### Issue: CORS error from frontend
```
Access to XMLHttpRequest at 'http://localhost:3000/api/...' 
from origin 'http://localhost:3031' has been blocked by CORS policy
```

**Solution:** Update `.env`:
```
CORS_ORIGIN=http://localhost:3031
```

### Issue: Database connection timeout
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
- Pastikan database server running
- Check `DATABASE_URL` di `.env`
- Verify credentials & host
- Cek firewall settings

### Issue: TypeScript compilation error
```
Type 'string' is not assignable to type 'number'
```

**Solution:**
```bash
# Clear dist folder
rm -rf dist/

# Rebuild
pnpm build

# atau check tsconfig.json untuk strict mode
```

### Issue: "Cannot find module" error
```
Error: Cannot find module 'express'
```

**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules pnpm-lock.yaml
pnpm install --frozen-lockfile
```

## Performance Tips

1. **Use indexes** di database untuk frequently queried columns
2. **Implement caching** untuk data yang jarang berubah
3. **Batch queries** ketika query multiple records
4. **Use pagination** untuk large result sets
5. **Monitor query performance** dengan tools seperti pgBench
6. **Optimize middleware** - order matters, async operations last
7. **Use connection pooling** untuk database
8. **Implement rate limiting** untuk prevent abuse

## Security Checklist

- [ ] Environment variables di `.env` (tidak di-commit)
- [ ] Password hashing untuk user credentials (bcrypt/argon2)
- [ ] JWT tokens signed dengan secret key
- [ ] CORS properly configured
- [ ] SQL injection prevention (use parameterized queries)
- [ ] XSS prevention (sanitize inputs)
- [ ] Rate limiting enabled
- [ ] HTTPS di production
- [ ] Security headers (helmet middleware)
- [ ] Regular dependency updates

## Maintenance Tasks

### Weekly
- Monitor logs untuk errors
- Check API performance metrics
- Review security alerts

### Monthly
- Update dependencies: `pnpm update`
- Review & optimize slow queries
- Analyze user feedback & issues
- Backup database

### Quarterly
- Security audit
- Performance testing
- Code review session
- Plan next features

## Release Checklist

Sebelum release ke production:

- [ ] Semua tests passing
- [ ] Code review approved
- [ ] Staging deployment successful
- [ ] Performance tested
- [ ] Security check passed
- [ ] Changelog updated
- [ ] Version bumped (package.json)
- [ ] Documentation updated
- [ ] Rollback plan ready
- [ ] Team notified

## Useful Commands Reference

```bash
# Development
pnpm dev              # Start dev server
pnpm build            # Build untuk production
pnpm start            # Run production build

# Testing & Quality
pnpm test             # Run tests
pnpm test:watch      # Run tests dengan watch mode
pnpm lint            # Lint code
pnpm format          # Format code dengan Prettier

# Database
pnpm db:migrate      # Run database migrations
pnpm db:rollback     # Rollback last migration
pnpm db:seed         # Seed database
pnpm db:drop         # Drop all tables (careful!)

# Monitoring
pnpm logs            # View application logs
pnpm stats           # Show application stats
pnpm health          # Check application health

# Utilities
pnpm info            # Show project info
pnpm clean           # Clean temporary files
pnpm reset           # Reset development environment
```

## Next Steps for Contributors

1. **Read** dokumentasi ini sepenuhnya
2. **Setup** development environment
3. **Create** feature branch untuk task Anda
4. **Follow** code style & conventions
5. **Write** tests untuk code Anda
6. **Submit** Pull Request
7. **Respond** ke code review feedback
8. **Celebrate** ketika merged! 🎉

## Roadmap

### Q4 2026
- [x] Project setup & scaffold
- [ ] Core villa management
- [ ] User authentication
- [ ] Booking system

### Q1 2027
- [ ] Payment integration
- [ ] Review & rating system
- [ ] Advanced search filters
- [ ] Admin dashboard

### Q2 2027
- [ ] Mobile app support
- [ ] Real-time notifications
- [ ] Analytics & reporting
- [ ] Performance optimization

## Additional Resources

### Learning Resources
- **Node.js Best Practices**: [github.com/goldbergyoni/nodebestpractices](https://github.com/goldbergyoni/nodebestpractices)
- **TypeScript Handbook**: [typescriptlang.org/docs](https://www.typescriptlang.org/docs)
- **RESTful API Design**: [restfulapi.net](https://restfulapi.net)
- **Express.js Documentation**: [expressjs.com](https://expressjs.com)
- **Database Design**: [Database Normalization Guide](https://en.wikipedia.org/wiki/Database_normalization)

### Tools & Services
- **API Testing**: [Postman](https://www.postman.com), [Insomnia](https://insomnia.rest)
- **Database GUI**: [DBeaver](https://dbeaver.io), [TablePlus](https://tableplus.com)
- **Code Editor**: [VS Code](https://code.visualstudio.com), [WebStorm](https://www.jetbrains.com/webstorm)
- **Version Control**: [GitHub Desktop](https://desktop.github.com)
- **API Documentation**: [Swagger/OpenAPI](https://swagger.io), [Redoc](https://redoc.ly)

---

## Final Notes

Terima kasih telah berkontribusi ke GoodVilla Backend! Dokumentasi ini akan terus diupdate seiring pengembangan proyek.

**Jika ada pertanyaan atau saran**, jangan ragu untuk:
- Membuat issue di repository
- Reach out ke team di Slack
- Baca dokumentasi yang lebih detail di Wiki

Happy coding! 🚀

---

**Updated:** 2026-10-31  
**Version:** 1.0.0  
**Maintained by:** Backend Development Team
