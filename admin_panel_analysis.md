# TimberWizard Admin Paneli - Mimari Plan

## Özet

TimberWizard için yönetim paneli sistemi kurulacak. Müşteri tasarım taleplerini veritabanına kaydedip, admin panelinden yönetilmesini sağlayacağız.

**Kapsam:**
- FAZ 1: Temel admin paneli (auth, tasarım listeleme, detay görüntüleme)
- FAZ 2: Müşteri eşleştirme ve filtreleme

**Teknoloji Kararları:**
- Database: **Prisma ORM** (SQLite veya PostgreSQL - deployment'a göre switch edilebilir)
- Auth: **jose (JWT) + bcrypt** (basit, genişletilebilir)
- Müşteri eşleştirme: **Otomatik** (telefon/e-posta ile)

---

## Mevcut Durum

```
timber-wizard-nextjs/
├── app/
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Wizard (client component)
├── components/
│   ├── ui/               # Button, Card, Input, Select
│   ├── wizard/           # WizardContainer, steps/
│   └── preview/          # 3D preview
└── lib/
    ├── types/cabin.ts    # CabinState, CustomerInfo, etc.
    ├── store/wizardStore.ts
    └── calculations/
```

**Eksikler:**
- API routes yok
- Database yok
- Authentication yok
- Veri kalıcılığı yok

---

## Yeni Dosya Yapısı

```
timber-wizard-nextjs/
├── app/
│   ├── (public)/                    # Wizard (mevcut)
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── admin/                       # YENİ: Admin panel
│   │   ├── layout.tsx               # Sidebar + Header
│   │   ├── page.tsx                 # Dashboard
│   │   ├── login/page.tsx
│   │   ├── designs/
│   │   │   ├── page.tsx             # Tasarım listesi
│   │   │   └── [id]/page.tsx        # Tasarım detay
│   │   └── customers/
│   │       ├── page.tsx             # Müşteri listesi
│   │       └── [id]/page.tsx        # Müşteri profili
│   └── api/                         # YENİ: API routes
│       ├── auth/
│       │   ├── login/route.ts
│       │   ├── logout/route.ts
│       │   └── me/route.ts
│       ├── designs/
│       │   ├── route.ts             # GET (list), POST (create)
│       │   └── [id]/route.ts        # GET, PATCH, DELETE
│       └── customers/
│           ├── route.ts             # GET (list)
│           └── lookup/route.ts      # GET (by phone/email)
├── components/
│   └── admin/                       # YENİ: Admin components
│       ├── layout/
│       │   ├── AdminSidebar.tsx
│       │   └── AdminHeader.tsx
│       ├── designs/
│       │   ├── DesignList.tsx
│       │   ├── DesignDetail.tsx
│       │   ├── DesignFilters.tsx
│       │   └── StatusBadge.tsx
│       ├── customers/
│       │   ├── CustomerList.tsx
│       │   └── CustomerHistory.tsx
│       └── dashboard/
│           └── StatsCards.tsx
├── lib/
│   ├── types/
│   │   └── admin.ts                 # YENİ: Admin types
│   ├── auth/                        # YENİ
│   │   ├── jwt.ts
│   │   ├── password.ts
│   │   └── middleware.ts
│   ├── db/                          # YENİ
│   │   └── prisma.ts
│   └── utils/
│       └── api.ts                   # YENİ: fetch helpers
├── prisma/                          # YENİ
│   ├── schema.prisma
│   └── seed.ts
├── middleware.ts                    # YENİ: Route protection
└── .env.local                       # YENİ
```

---

## Database Şeması

```prisma
// prisma/schema.prisma

datasource db {
  provider = "sqlite"  // veya "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model Admin {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  name         String
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Customer {
  id        String    @id @default(cuid())
  name      String
  phone     String?   @unique
  email     String?   @unique
  city      String?
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  designs   Design[]

  @@index([phone])
  @@index([email])
}

model Design {
  id           String       @id @default(cuid())
  customerId   String?
  customer     Customer?    @relation(fields: [customerId], references: [id])

  // İletişim bilgileri (form'dan gelen)
  contactName  String
  contactPhone String?
  contactEmail String?
  contactCity  String?
  contactNotes String?

  // Cabin config (JSON)
  cabinConfig  String

  // Hesaplanan değerler
  grossArea     Float
  totalM3       Float
  estimatedCost Float?

  // Durum
  status    DesignStatus @default(NEW)
  createdAt DateTime     @default(now())
  updatedAt DateTime     @updatedAt
  viewedAt  DateTime?

  @@index([contactPhone])
  @@index([contactEmail])
  @@index([status])
  @@index([createdAt])
}

enum DesignStatus {
  NEW
  VIEWED
  CONTACTED
  QUOTED
  APPROVED
  REJECTED
  ARCHIVED
}
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/auth/login` | Admin girişi, JWT cookie set |
| POST | `/api/auth/logout` | Cookie temizle |
| GET | `/api/auth/me` | Session kontrolü |

### Designs
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/designs` | **Public** - Wizard'dan yeni tasarım |
| GET | `/api/designs` | **Admin** - Liste (filtreleme, pagination) |
| GET | `/api/designs/[id]` | **Admin** - Tekil tasarım detay |
| PATCH | `/api/designs/[id]` | **Admin** - Status güncelle |
| DELETE | `/api/designs/[id]` | **Admin** - Sil |

### Customers
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/api/customers` | **Admin** - Müşteri listesi |
| GET | `/api/customers/lookup?phone=x` | **Admin** - Eşleştirme |
| GET | `/api/customers/[id]` | **Admin** - Profil + geçmiş |

---

## Veri Akışı

### 1. Wizard → Backend
```
Step10PDF.tsx
    │
    │  "Teklif Gönder" butonu
    │
    ▼
POST /api/designs
    │
    │  1. Validate (Zod)
    │  2. Normalize phone/email
    │  3. Customer lookup (otomatik eşleştirme)
    │  4. Create Design record
    │  5. If customer found → link customerId
    │
    ▼
Database: Design + Customer (optional)
```

### 2. Admin Panel
```
/admin/login → JWT cookie
    │
    ▼
/admin/designs → GET /api/designs
    │
    │  Filters: status, date, search
    │
    ▼
/admin/designs/[id] → GET /api/designs/[id]
    │
    │  - Cabin config görüntüle
    │  - 3D preview
    │  - Status değiştir
    │
    ▼
/admin/customers/[id] → Müşteri geçmişi
```

---

## Kritik Dosyalar (Değiştirilecek)

### Mevcut Dosyalar
| Dosya | Değişiklik |
|-------|------------|
| `components/wizard/steps/Step10PDF.tsx` | "Teklif Gönder" butonu ekle |
| `lib/store/wizardStore.ts` | `submitDesign()` action ekle |
| `lib/types/cabin.ts` | Export'ları kontrol et |
| `app/layout.tsx` | Route grupları için referans |

### Yeni Dosyalar (Önemli)
| Dosya | İçerik |
|-------|--------|
| `prisma/schema.prisma` | Database şeması |
| `lib/auth/jwt.ts` | Token sign/verify |
| `lib/auth/middleware.ts` | Auth guard |
| `middleware.ts` | /admin/* koruması |
| `app/api/designs/route.ts` | Ana API endpoint |
| `lib/types/admin.ts` | Admin type tanımları |

---

## Implementasyon Adımları

### FAZ 1: Temel Admin Paneli

**Adım 1.1: Database Setup**
```bash
npm install prisma @prisma/client
npx prisma init
# schema.prisma yaz
npx prisma migrate dev --name init
```
- [ ] prisma/schema.prisma oluştur
- [ ] .env.local'a DATABASE_URL ekle
- [ ] lib/db/prisma.ts singleton

**Adım 1.2: Authentication**
```bash
npm install jose bcrypt @types/bcrypt
```
- [ ] lib/auth/jwt.ts
- [ ] lib/auth/password.ts
- [ ] lib/auth/middleware.ts
- [ ] app/api/auth/login/route.ts
- [ ] app/api/auth/logout/route.ts
- [ ] middleware.ts (route protection)
- [ ] prisma/seed.ts (ilk admin)

**Adım 1.3: Admin Layout**
- [ ] app/admin/layout.tsx
- [ ] app/admin/login/page.tsx
- [ ] components/admin/layout/AdminSidebar.tsx
- [ ] components/admin/layout/AdminHeader.tsx

**Adım 1.4: Wizard Submit**
- [ ] app/api/designs/route.ts (POST)
- [ ] Step10PDF.tsx'e buton ekle
- [ ] lib/utils/api.ts (fetch helper)
- [ ] wizardStore.ts'e submitDesign ekle

**Adım 1.5: Design Listeleme**
- [ ] app/api/designs/route.ts (GET)
- [ ] app/admin/designs/page.tsx
- [ ] components/admin/designs/DesignList.tsx
- [ ] components/admin/common/Pagination.tsx

**Adım 1.6: Design Detay**
- [ ] app/api/designs/[id]/route.ts
- [ ] app/admin/designs/[id]/page.tsx
- [ ] components/admin/designs/DesignDetail.tsx
- [ ] 3D preview entegrasyonu

**Adım 1.7: Dashboard**
- [ ] app/admin/page.tsx
- [ ] components/admin/dashboard/StatsCards.tsx
- [ ] Basit istatistikler

---

### FAZ 2: Teklif Yönetimi

**Adım 2.1: Otomatik Müşteri Eşleştirme**
- [ ] Design POST'ta customer lookup
- [ ] Telefon normalize fonksiyonu
- [ ] Email lowercase normalize

**Adım 2.2: Müşteri Yönetimi**
- [ ] app/api/customers/route.ts
- [ ] app/api/customers/lookup/route.ts
- [ ] app/admin/customers/page.tsx
- [ ] app/admin/customers/[id]/page.tsx
- [ ] components/admin/customers/CustomerHistory.tsx

**Adım 2.3: Filtreleme**
- [ ] components/admin/designs/DesignFilters.tsx
- [ ] Tarih aralığı (date-fns)
- [ ] Status dropdown
- [ ] Arama input

**Adım 2.4: Status Yönetimi**
- [ ] PATCH /api/designs/[id]
- [ ] Status dropdown component
- [ ] viewedAt otomatik güncelleme

---

## Environment Variables

```env
# .env.local

# Database
DATABASE_URL="file:./data/timber.db"
# veya PostgreSQL: "postgresql://user:pass@host:5432/db"

# Auth
JWT_SECRET="min-32-karakter-rastgele-string-buraya"

# Admin seed (sadece geliştirme)
ADMIN_EMAIL="admin@timberwizard.com"
ADMIN_PASSWORD="securepassword123"
```

---

## Güvenlik

- [x] JWT httpOnly cookie (XSS koruması)
- [x] bcrypt password hashing
- [x] Prisma (SQL injection koruması)
- [x] Zod input validation
- [x] middleware.ts route protection
- [ ] Rate limiting (sonra eklenebilir)

---

## Deployment Notları

### Vercel
- PostgreSQL kullan (Neon/Supabase - ücretsiz tier)
- `DATABASE_URL` env var

### Railway / Fly.io
- SQLite kullanılabilir
- Persistent volume gerekli

### VPS
- SQLite veya PostgreSQL
- Nginx reverse proxy önerisi

---

## Doğrulama (Test)

### Build
```bash
npm run build
npm run lint
```

### Manuel Test
1. `npm run dev`
2. Wizard'dan tasarım oluştur
3. Step 10'da "Teklif Gönder"
4. `/admin/login` → giriş yap
5. `/admin/designs` → liste görüntüle
6. Tasarım detayına tıkla
7. Status değiştir
8. Aynı telefon ile yeni tasarım → müşteri eşleşmeli

### Database
```bash
npx prisma studio  # GUI ile veritabanı kontrol
```
