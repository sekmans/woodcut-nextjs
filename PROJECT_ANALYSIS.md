# TimberWizard Next.js - Proje Analiz Raporu

> Son Güncelleme: 2026-02-05
> Bu dosya her oturum başında referans olarak kullanılabilir.

---

## 1. GENEL BAKIŞ

**Proje Adı:** TimberWizard
**Proje Türü:** Kütük Ev Konfiguratör Uygulaması
**Framework:** Next.js 14.2.35 (App Router)
**Dil:** TypeScript 5.9.3 (strict mode)

### Temel Özellikler
- 10 adımlı interaktif wizard arayüzü
- Gerçek zamanlı 3D önizleme (Three.js)
- Otomatik hacim ve maliyet hesaplama
- PDF teklif oluşturma
- Tamamen client-side (backend yok)

---

## 2. TEKNOLOJİ STACK'İ

| Kategori | Teknoloji | Versiyon |
|----------|-----------|----------|
| **Framework** | Next.js | 14.2.35 |
| **UI Library** | React | 18.3.1 |
| **State Management** | Zustand | 5.0.11 |
| **3D Graphics** | Three.js | 0.160.0 |
| **3D React** | @react-three/fiber | 8.15.19 |
| **3D Helpers** | @react-three/drei | 9.92.7 |
| **Styling** | Tailwind CSS | 3.4.0 |
| **PDF** | @react-pdf/renderer | 4.3.2 |
| **Forms** | react-hook-form | 7.71.1 |
| **Validation** | Zod | 4.3.6 |
| **Icons** | lucide-react | 0.563.0 |

---

## 3. DIZIN YAPISI

```
timber-wizard-nextjs/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout (metadata, fonts)
│   ├── page.tsx                 # Ana sayfa (client component)
│   └── globals.css              # Global stiller
│
├── components/
│   ├── ui/                      # Yeniden kullanılabilir UI bileşenleri
│   │   ├── Button.tsx           # Özelleştirilebilir buton
│   │   ├── Card.tsx             # Kart wrapper
│   │   ├── Input.tsx            # Input alanı
│   │   ├── Select.tsx           # Dropdown
│   │   └── Slider.tsx           # Range slider
│   │
│   ├── wizard/                  # Wizard bileşenleri
│   │   ├── WizardContainer.tsx  # Ana wizard orchestrator
│   │   ├── StepIndicator.tsx    # Adım göstergesi
│   │   ├── NavigationButtons.tsx # Navigasyon kontrolleri
│   │   └── steps/               # 10 wizard adımı
│   │       ├── Step1Dimensions.tsx     # Boyut ayarları
│   │       ├── Step2Foundation.tsx     # Temel seçimi
│   │       ├── Step3Interior.tsx       # Oda düzeni
│   │       ├── Step4DoorsWindows.tsx   # Kapı/pencere
│   │       ├── Step5WallHeight.tsx     # Duvar yüksekliği
│   │       ├── Step6Roof.tsx           # Çatı tipi
│   │       ├── Step7Material.tsx       # Malzeme seçimi
│   │       ├── Step8Summary.tsx        # Özet görüntüleme
│   │       ├── Step9Contact.tsx        # Müşteri bilgileri
│   │       └── Step10PDF.tsx           # PDF export
│   │
│   ├── preview/                 # 3D görselleştirme
│   │   ├── CabinPreview3D.tsx   # Three.js canvas wrapper
│   │   └── CabinModel.tsx       # 3D geometri render
│   │
│   └── pdf/
│       └── QuotePDF.tsx         # PDF döküman oluşturucu
│
├── lib/
│   ├── types/
│   │   └── cabin.ts             # TypeScript interface'leri
│   ├── constants/
│   │   └── pricing.ts           # Fiyatlandırma, etiketler, varsayılanlar
│   ├── calculations/
│   │   └── cabinCalculator.ts   # Hacim/alan/maliyet hesaplamaları
│   ├── utils/
│   │   └── formatters.ts        # Sayı, para, tarih formatlama
│   └── store/
│       └── wizardStore.ts       # Zustand state yönetimi
│
├── public/                       # Statik dosyalar
│
└── Konfigürasyon Dosyaları
    ├── package.json             # Bağımlılıklar & scriptler
    ├── tsconfig.json            # TypeScript ayarları
    ├── next.config.mjs          # Next.js ayarları
    ├── tailwind.config.ts       # Tailwind tema
    ├── postcss.config.mjs       # PostCSS pluginleri
    ├── .eslintrc.json           # ESLint kuralları
    ├── global.d.ts              # Three.js type declarations
    └── next-env.d.ts            # Next.js generated types
```

---

## 4. WIZARD ADIMLARI

| Adım | Dosya | Açıklama | State Çıktısı |
|------|-------|----------|---------------|
| 1 | Step1Dimensions.tsx | Genişlik/uzunluk (3-20m) | `dimensions: {width, length}` |
| 2 | Step2Foundation.tsx | Temel tipi seçimi | `foundationType` |
| 3 | Step3Interior.tsx | Oda ekleme/düzenleme | `rooms: Room[]` |
| 4 | Step4DoorsWindows.tsx | Kapı/pencere yerleştirme | `doors[], windows[]` |
| 5 | Step5WallHeight.tsx | Tavan yüksekliği (2.4-4m) | `wallHeight` |
| 6 | Step6Roof.tsx | Çatı tipi & açısı | `roofType, roofAngle` |
| 7 | Step7Material.tsx | Tomruk kalınlığı | `logThickness, woodType` |
| 8 | Step8Summary.tsx | Teknik özet | Hesaplamalar gösterilir |
| 9 | Step9Contact.tsx | Müşteri bilgileri | `customerInfo` |
| 10 | Step10PDF.tsx | PDF indirme | PDF dosyası oluşturulur |

---

## 5. STATE YÖNETİMİ (Zustand)

**Store Konumu:** `lib/store/wizardStore.ts`

### Ana State Yapısı
```typescript
interface WizardStore {
  // Navigasyon
  currentStep: number;           // 0-9

  // Cabin konfigürasyonu
  cabin: CabinState;

  // Hesaplamalar
  calculations: CabinCalculation | null;
  costBreakdown: CostBreakdown | null;
  warnings: string[];

  // Seçim durumları
  selectedRoomId: string | null;
  selectedDoorId: string | null;
  selectedWindowId: string | null;
  overlappingRoomIds: Set<string>;
}
```

### Önemli Action'lar
- `setStep()`, `nextStep()`, `prevStep()` - Navigasyon
- `updateDimensions()` - Boyut güncelleme
- `addRoom()`, `updateRoomPosition()`, `removeRoom()` - Oda yönetimi
- `addDoor()`, `addWindow()` - Kapı/pencere ekleme
- `setRoofType()`, `setRoofAngle()` - Çatı ayarları
- `setLogThickness()` - Malzeme seçimi
- `calculateAll()` - Tüm hesaplamaları tetikler
- `reset()` - Varsayılana döner

---

## 6. TİP TANIMLARI

**Konum:** `lib/types/cabin.ts`

### Temel Interface'ler

```typescript
// Boyutlar
interface CabinDimensions {
  width: number;        // metre (3-20)
  length: number;       // metre (3-20)
  wallHeight: number;   // metre (2.4-4)
}

// Oda
interface Room {
  id: string;           // UUID
  name: string;         // "Yatak Odası 1"
  type: RoomType;       // 'bedroom' | 'bathroom' | 'living' | 'kitchen' | 'storage'
  x: number;            // Normalize pozisyon (0-1)
  y: number;            // Normalize pozisyon (0-1)
  width: number;        // Normalize (0-1)
  height: number;       // Normalize (0-1)
}

// Kapı
interface DoorSpec {
  id: string;
  wallIndex: number;    // 0-3 (K, D, G, B)
  position: number;     // 0-1 duvar üzerinde
  width: number;        // cm
  height: number;       // cm
  isExterior: boolean;
}

// Pencere
interface WindowSpec {
  id: string;
  wallIndex: number;    // 0-3
  position: number;     // 0-1
  width: number;        // cm
  height: number;       // cm
  heightFromFloor: number; // cm
}
```

### Enum Değerleri
```typescript
type FoundationType = 'concrete' | 'wood' | 'screw';
type RoofType = 'single_slope' | 'gable' | 'hip';
type LogThickness = 10 | 14 | 18 | 22;  // cm
type WoodType = 'spruce' | 'pine' | 'oak';
type RoomType = 'bedroom' | 'bathroom' | 'living' | 'kitchen' | 'storage';
```

---

## 7. HESAPLAMA MANTIĞI

**Konum:** `lib/calculations/cabinCalculator.ts`

### Hacim Hesaplamaları

**Duvar Hacmi:**
```
Duvar Alanı = Çevre × Yükseklik - Açıklık Alanı
Duvar m³ = Duvar Alanı × Tomruk Kalınlığı (metre)
```

**Çatı Hacmi:**
```
Çatı Alanı = Brüt Alan × Tip Çarpanı / cos(açı)
Çarpanlar: Tek Eğim=1.10, Beşik=1.15, Kırma=1.25
Çatı m³ = Çatı Alanı × 0.15 × 0.05
```

**Döşeme Hacmi:**
```
Döşeme m³ = Brüt Alan × 0.08 × 0.15
```

### Maliyet Hesaplamaları

**Birim Fiyatlar** (pricing.ts'den):
- Ahşap: 9,500 TL/m³ (Ladin)
- Temel: 450-550 TL/m² (beton/ahşap/vida)
- Çatı: 200 TL/m²
- Dış Kapı: 3,500 TL
- İç Kapı: 2,000 TL
- Pencere: 1,800 TL

**Toplam Formül:**
```
Malzeme Alt Toplam = Ahşap + Temel + Çatı + Kapılar + Pencereler
İşçilik = Malzeme Alt Toplam × 0.40 (40%)
Ara Toplam = Malzeme + İşçilik
KDV = Ara Toplam × 0.20 (20%)
TOPLAM = Ara Toplam + KDV
```

---

## 8. 3D ÖNIZLEME

**Bileşenler:**
- `CabinPreview3D.tsx` - Canvas wrapper, kontroller
- `CabinModel.tsx` - Geometri render

### Özellikler
- Gerçek zamanlı güncelleme
- Yarı saydam duvarlar (iç görünüm için)
- Kapı/pencere doğru duvarlara yerleştirilir
- Çatı tipi ve açısı görselleştirilir
- Döndürme, zoom, pan kontrolleri
- Environment lighting ve gölgeler

### Render Key
```javascript
key={`${doors.length}-${windows.length}-${rooms.length}-${roofType}-${roofAngle}`}
```
State değiştiğinde 3D model yeniden oluşturulur.

---

## 9. UI BILEŞENLERİ

**Konum:** `components/ui/`

| Bileşen | Özellikler |
|---------|------------|
| **Button** | `variant`: primary/secondary/outline/ghost, `size`: sm/md/lg, `isLoading` |
| **Card** | `variant`: default/glass/elevated, `isSelected`, `isClickable` |
| **Input** | `label`, `error`, `helperText` |
| **Slider** | `label`, `value`, `min`, `max`, `step`, `suffix`, `formatValue` |
| **Select** | Temel dropdown implementasyonu |

---

## 10. STİLLENDİRME

### Tailwind Konfigürasyonu

**Özel Renk Paleti (Timber):**
- timber-50: #F8F5EE (en açık)
- timber-100 ~ timber-400: Ara tonlar
- timber-500: #8B7355 (orta)
- timber-600 ~ timber-800: Koyu tonlar
- timber-900: #2C1810 (en koyu)

**Accent Renkler:**
- Orange: #EA580C (primary action)
- Amber: #FBBF24 (secondary)
- Green: #15803D (success)
- Red: #B91C1C (error)

**Özel Extensions:**
- Font: Manrope
- Gradients: gradient-timber, gradient-wood
- Shadows: shadow-timber, shadow-timber-lg

---

## 11. YAPILANDIRMA DOSYALARI

| Dosya | Amaç |
|-------|------|
| `package.json` | Bağımlılıklar, scripts (dev, build, start, lint) |
| `tsconfig.json` | TypeScript: strict mode, path alias (`@/*`) |
| `next.config.mjs` | Three.js transpile, webpack canvas external |
| `tailwind.config.ts` | Özel tema, renkler, fontlar |
| `postcss.config.mjs` | Tailwind + Autoprefixer |
| `.eslintrc.json` | next/core-web-vitals extends |
| `global.d.ts` | Three.js Fiber JSX type declarations |

---

## 12. UYARILAR & VALİDASYON

Sistem aşağıdaki durumlarda uyarı üretir:
- Alan < 15m² (çok küçük)
- Alan > 150m² (yapısal analiz gerekli)
- En-boy oranı > 3:1 (stabilite sorunu)
- Düşük tavan + geniş alan (konfor uyarısı)
- Dış kapı eksik (güvenlik)
- Küçük alanda çok oda (alan kısıtı)
- Banyo ayrı odada değil

---

## 13. SCRIPT'LER

```bash
npm run dev      # Geliştirme sunucusu (port 3000)
npm run build    # Production build
npm run start    # Production sunucu
npm run lint     # ESLint kontrol
```

---

## 14. ÖNEMLİ NOTLAR

### Backend/Veritabanı
- Yok - Tamamen client-side uygulama
- Tüm state Zustand'da memory'de tutulur
- Environment variable gerekmiyor

### Authentication
- Yok - Public konfiguratör aracı

### Dil
- Türkçe (tr-TR) tüm arayüzde
- Locale-aware number/date formatting

### Performance Optimizasyonları
- Dynamic import ile 3D önizleme (SSR yok)
- Lazy component loading
- Memoization (Three.js materials)
- Normalize koordinatlar (scalable room positioning)

---

## 15. GELİŞTİRME İPUÇLARI

### Yeni Adım Eklemek
1. `components/wizard/steps/` altına yeni step bileşeni oluştur
2. `WizardContainer.tsx`'de step listesine ekle
3. Gerekli state'i `wizardStore.ts`'e ekle

### Yeni Oda Tipi Eklemek
1. `lib/types/cabin.ts`'de RoomType'a ekle
2. `lib/constants/pricing.ts`'de label ve renk ekle
3. Step3Interior'da seçenek olarak ekle

### Fiyat Güncellemek
- `lib/constants/pricing.ts` dosyasını düzenle
- `PRICING` objesi tüm birim fiyatları içerir

### 3D Model Değiştirmek
- `components/preview/CabinModel.tsx` dosyasını düzenle
- Three.js geometry ve material'ları burada tanımlı

---

## 16. BİLİNEN KISITLAMALAR

1. Oda çakışma tespiti basit (O(n²))
2. PDF sadece client-side oluşturulur
3. Veri kalıcılığı yok (sayfa yenilemede sıfırlanır)
4. Tek dil desteği (Türkçe)
5. Mobil deneyim sınırlı (3D performans)

---

*Bu rapor Claude tarafından 2026-02-05 tarihinde oluşturulmuştur.*
