'use client';

import { useWizardStore } from '@/lib/store/wizardStore';
import { Slider } from '@/components/ui/Slider';
import { Card } from '@/components/ui/Card';
import { CABIN_PRESETS } from '@/lib/types/cabin';
import { DIMENSION_CONSTRAINTS } from '@/lib/constants/pricing';
import { formatM2 } from '@/lib/utils/formatters';
import { Ruler, Maximize2 } from 'lucide-react';

export function Step1Dimensions() {
  const { cabin, updateDimensions } = useWizardStore();
  const { width, length } = cabin.dimensions;
  const area = width * length;

  const handlePresetClick = (preset: typeof CABIN_PRESETS[number]) => {
    updateDimensions({ width: preset.width, length: preset.length });
  };

  return (
    <div className="space-y-8">
      {/* Description */}
      <p className="text-timber-600">
        Kütük evinizin temel boyutlarını belirleyin. En ve boy değerlerini
        ayarlayarak toplam alanı görüntüleyebilirsiniz.
      </p>

      {/* Presets - HIDDEN for now */}
      {false && (
        <div>
          <h3 className="text-sm font-semibold text-timber-700 mb-3">
            Hazır Boyutlar
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {CABIN_PRESETS.map((preset) => {
              const isSelected = preset.width === width && preset.length === length;
              return (
                <Card
                  key={preset.name}
                  variant="default"
                  isClickable
                  isSelected={isSelected}
                  onClick={() => handlePresetClick(preset)}
                  className="p-4 text-center"
                >
                  <div className="font-bold text-timber-900">{preset.name}</div>
                  <div className="text-sm text-timber-600">
                    {preset.width}m x {preset.length}m
                  </div>
                  <div className="text-xs text-timber-500 mt-1">
                    {preset.description}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Sliders */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <Ruler className="w-5 h-5 text-accent-orange" />
          <h3 className="text-sm font-semibold text-timber-700">
            Manuel Ayarlama
          </h3>
        </div>

        <Slider
          label="En (Genişlik)"
          value={width}
          min={DIMENSION_CONSTRAINTS.minWidth}
          max={DIMENSION_CONSTRAINTS.maxWidth}
          step={0.5}
          suffix=" m"
          onChange={(e) => updateDimensions({ width: parseFloat(e.target.value) })}
        />

        <Slider
          label="Boy (Uzunluk)"
          value={length}
          min={DIMENSION_CONSTRAINTS.minLength}
          max={DIMENSION_CONSTRAINTS.maxLength}
          step={0.5}
          suffix=" m"
          onChange={(e) => updateDimensions({ length: parseFloat(e.target.value) })}
        />
      </div>

      {/* Area display */}
      <Card variant="glass" className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-orange to-accent-amber flex items-center justify-center">
              <Maximize2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-timber-600">Toplam Alan</div>
              <div className="text-2xl font-bold text-timber-900">
                {formatM2(area)}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-timber-600">Boyutlar</div>
            <div className="text-lg font-semibold text-timber-800">
              {width}m × {length}m
            </div>
          </div>
        </div>
      </Card>

    </div>
  );
}
