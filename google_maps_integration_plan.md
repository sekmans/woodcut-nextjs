# Haritaya Yerleştir - Google Maps Entegrasyonu

## Amaç

3D preview'daki butona tıklanınca açılan modal ile kullanıcı kabini Google Maps üzerinde arsasına konumlandırır. Bu sayede ön/arka/sağ/sol duvar referansı somutlaşır.

## Değişecek/Eklenecek Dosyalar

### Değişecek
| Dosya | Değişiklik |
|-------|------------|
| `components/preview/CabinPreview3D.tsx` L65-76 | 📍 buton eklenir (mevcut 🔄 yanına) |
| `lib/types/cabin.ts` L119-131 | `CabinState`'e `location?` alanı eklenir |
| `lib/store/wizardStore.ts` | `setLocation()` action eklenir |
| `.env.local` | `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` eklenir |

### Yeni Dosyalar
| Dosya | İçerik |
|-------|--------|
| `components/map/MapPlacementModal.tsx` | Modal + Google Maps + kabin dikdörtgeni |
| `components/map/CabinOverlay.tsx` | Harita üzerindeki döndürülebilir dikdörtgen |

## Veri Modeli

```typescript
// cabin.ts'e eklenecek
interface CabinLocation {
  lat: number;
  lng: number;
  rotation: number;    // derece (0-360), kuzeye göre saat yönünde
  address?: string;    // Geocoding'den gelen adres
}

// CabinState'e eklenecek
interface CabinState {
  // ... mevcut alanlar
  location?: CabinLocation;  // opsiyonel
}
```

## Yön Eşleştirme Mantığı

```
rotation = 0° (kuzey):
  wallIndex 0 (Kuzey) = Arka
  wallIndex 2 (Güney) = Ön    ← varsayılan

rotation = 90° (doğu):
  Kabin 90° saat yönünde döndü
  "Ön" artık doğuya bakıyor

Kullanıcı kabini haritada döndürdüğünde
rotation değeri kaydedilir. Duvar label'ları
değişmez - ama haritada kabinin hangi yönü
nereye baktığı görünür.
```

## UI Akışı

```
1. Kullanıcı 3D preview'da 📍 butonuna tıklar
2. MapPlacementModal açılır (full-screen mobile, centered desktop)
3. Arama kutusuna adres yazar
4. Google Maps Geocoding → harita o noktaya zoom
5. Kabin ayak izi (dikdörtgen) harita ortasında görünür
6. Kullanıcı dikdörtgeni:
   - Sürükleyerek konumlandırır
   - Döndürme kolunu kullanarak yönlendirir
7. "Kaydet" → location store'a yazılır, modal kapanır
8. 3D preview'daki 📍 butonu yeşile döner (konum set edildi)
```

## Implementasyon

### Adım 1: Google Maps API Setup
- `npm install @react-google-maps/api`
- `.env.local`'a API key ekle
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=...`
- Google Cloud Console'da Maps JavaScript API + Geocoding API aktif et

### Adım 2: Type ve Store güncellemesi
- `cabin.ts` → `CabinLocation` interface + `CabinState.location?`
- `wizardStore.ts` → `setLocation(location: CabinLocation | undefined)` action

### Adım 3: MapPlacementModal component
- Google Maps render (satellite view)
- Adres arama (Places Autocomplete)
- Kabin dikdörtgeni overlay (boyutlar cabin.dimensions'dan)
- Sürükle + döndür interaksiyonu
- Kaydet/İptal butonları
- Mobile: tam ekran, Desktop: 80vh modal

### Adım 4: CabinPreview3D'ye buton ekle
- `MapPin` iconu (lucide-react'tan)
- Mevcut rotate butonunun yanına
- location varsa yeşil, yoksa beyaz/gri
- Tıklanınca modal açılır

### Adım 5: CabinOverlay (harita üzerindeki dikdörtgen)
- Google Maps OverlayView veya Polygon
- `cabin.dimensions.width` x `cabin.dimensions.length` metre
- Döndürme kolu (rotation handle)
- Duvar label'ları göster (Ön, Arka, Sağ, Sol)

## API Maliyeti

| API | Ücretsiz/Ay | Bu proje için |
|-----|-------------|---------------|
| Maps JS API | 28.000 yükleme | Yeterli |
| Geocoding | 40.000 istek | Yeterli |
| Places | 5.000 session | Yeterli |

## Doğrulama

1. `npm run build` hatasız
2. 📍 butonu 3D preview'da görünür
3. Modal açılır, adres aranabilir
4. Dikdörtgen haritada görünür, sürüklenebilir, döndürülebilir
5. Kaydet → buton yeşile döner
6. Store'da location verisi mevcut
