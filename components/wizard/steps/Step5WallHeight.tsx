'use client';

import { useWizardStore } from '@/lib/store/wizardStore';
import { Slider } from '@/components/ui/Slider';
import { Card } from '@/components/ui/Card';
import { DIMENSION_CONSTRAINTS } from '@/lib/constants/pricing';
import { ArrowUpDown, Home } from 'lucide-react';

export function Step5WallHeight() {
  const { cabin, updateDimensions } = useWizardStore();
  const { wallHeight } = cabin.dimensions;
  const { width, length } = cabin.dimensions;

  // Calculate wall area
  const perimeter = 2 * (width + length);
  const wallArea = perimeter * wallHeight;

  return (
    <div className="space-y-8">
      {/* Description */}
      <p className="text-timber-600">
        Duvar yüksekliğini belirleyin. Yükseklik, iç mekan konforu ve malzeme
        miktarını doğrudan etkiler.
      </p>

      {/* Height slider */}
      <div className="max-w-xl mx-auto">
        <Slider
          label="Duvar Yüksekliği"
          value={wallHeight}
          min={DIMENSION_CONSTRAINTS.minWallHeight}
          max={DIMENSION_CONSTRAINTS.maxWallHeight}
          step={0.1}
          suffix=" m"
          formatValue={(v) => v.toFixed(1)}
          onChange={(e) =>
            updateDimensions({ wallHeight: parseFloat(e.target.value) })
          }
        />
      </div>

      {/* Preset heights */}
      <div>
        <h3 className="text-sm font-semibold text-timber-700 mb-3">
          Önerilen Yükseklikler
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { height: 2.4, label: 'Standart', desc: 'Ekonomik seçenek' },
            { height: 2.8, label: 'Konforlu', desc: 'Yaygın tercih' },
            { height: 3.2, label: 'Ferah', desc: 'Geniş mekanlar için' },
          ].map((preset) => (
            <Card
              key={preset.height}
              variant="default"
              isClickable
              isSelected={Math.abs(wallHeight - preset.height) < 0.05}
              onClick={() => updateDimensions({ wallHeight: preset.height })}
              className="p-4 text-center"
            >
              <div className="text-2xl font-bold text-timber-900">
                {preset.height}m
              </div>
              <div className="text-sm font-medium text-timber-700">
                {preset.label}
              </div>
              <div className="text-xs text-timber-500">{preset.desc}</div>
            </Card>
          ))}
        </div>
      </div>

      {/* Visual representation */}
      <Card variant="glass" className="p-4 sm:p-6">
        <div className="flex flex-col md:flex-row items-stretch md:items-start gap-4 md:gap-6">
          {/* Side view illustration */}
          <div className="flex-1 relative h-48 sm:h-56 md:h-64 bg-timber-100 rounded-xl overflow-hidden order-1 md:order-none">
            {/* Ground */}
            <div className="absolute bottom-0 left-0 right-0 h-4 bg-amber-900" />

            {/* House shape */}
            <div
              className="absolute left-1/2 -translate-x-1/2 bottom-4 bg-amber-700 transition-all duration-300"
              style={{
                width: '60%',
                height: `${((wallHeight - DIMENSION_CONSTRAINTS.minWallHeight) /
                  (DIMENSION_CONSTRAINTS.maxWallHeight - DIMENSION_CONSTRAINTS.minWallHeight)) * 50 + 30}%`,
              }}
            >
              {/* Roof */}
              <div
                className="absolute -top-8 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[80px] border-r-[80px] border-b-[32px] border-l-transparent border-r-transparent border-b-amber-800"
                style={{ width: '120%' }}
              />

              {/* Door */}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-12 bg-amber-900 rounded-t" />

              {/* Window */}
              <div className="absolute top-4 left-4 w-6 h-6 bg-sky-200 border-2 border-amber-800" />
              <div className="absolute top-4 right-4 w-6 h-6 bg-sky-200 border-2 border-amber-800" />

              {/* Height indicator */}
              <div className="absolute -right-12 top-0 bottom-0 flex items-center">
                <div className="h-full w-px bg-accent-orange" />
                <div className="absolute top-1/2 -translate-y-1/2 -right-2">
                  <ArrowUpDown className="w-4 h-4 text-accent-orange" />
                </div>
              </div>
            </div>

            {/* Height label */}
            <div className="absolute top-2 right-2 bg-white/80 px-2 py-1 rounded text-sm font-bold text-accent-orange">
              {wallHeight.toFixed(1)}m
            </div>
          </div>

          {/* Stats */}
          <div className="w-full md:w-48 order-2 md:order-none">
            <div className="flex items-center gap-3 mb-3 md:mb-4">
              <Home className="w-5 h-5 text-accent-orange" />
              <span className="text-sm font-medium text-timber-700">
                Duvar Bilgileri
              </span>
            </div>

            <div className="grid grid-cols-3 md:grid-cols-1 gap-3 text-sm">
              <div>
                <div className="text-timber-500 text-xs sm:text-sm">Çevre Uzunluğu</div>
                <div className="font-semibold text-timber-900">
                  {perimeter.toFixed(1)} m
                </div>
              </div>
              <div>
                <div className="text-timber-500 text-xs sm:text-sm">Duvar Alanı</div>
                <div className="font-semibold text-timber-900">
                  {wallArea.toFixed(1)} m²
                </div>
              </div>
              <div>
                <div className="text-timber-500 text-xs sm:text-sm">İç Hacim</div>
                <div className="font-semibold text-timber-900">
                  {(width * length * wallHeight).toFixed(1)} m³
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Tips */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <h4 className="font-semibold text-amber-800 mb-2">İpucu</h4>
        <p className="text-sm text-amber-700">
          Yüksek tavanlar mekanı daha ferah gösterir ancak ısıtma maliyetini
          artırır. Soğuk iklimlerde 2.6-2.8m arası ideal yüksekliktir.
        </p>
      </div>
    </div>
  );
}
