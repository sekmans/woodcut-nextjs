'use client';

import { useWizardStore } from '@/lib/store/wizardStore';
import { Slider } from '@/components/ui/Slider';
import { Card } from '@/components/ui/Card';
import type { RoofType } from '@/lib/types/cabin';
import {
  ROOF_LABELS,
  ROOF_DESCRIPTIONS,
  ROOF_AREA_MULTIPLIERS,
  DIMENSION_CONSTRAINTS,
} from '@/lib/constants/pricing';
import { Hexagon, Triangle, Home } from 'lucide-react';

const ROOF_ICONS: Record<RoofType, React.ReactNode> = {
  singleSlope: <div className="w-8 h-4 bg-current transform -skew-y-6" />,
  gable: <Triangle className="w-8 h-8" />,
  hip: <Hexagon className="w-8 h-8" />,
};

export function Step6Roof() {
  const { cabin, setRoofType, setRoofAngle } = useWizardStore();
  const { roofType, roofAngle, dimensions } = cabin;
  const grossArea = dimensions.width * dimensions.length;

  // Calculate roof area
  const multiplier = ROOF_AREA_MULTIPLIERS[roofType];
  const angleRadians = (roofAngle * Math.PI) / 180;
  const cosAngle = Math.cos(angleRadians);
  const roofArea = (grossArea * multiplier) / (cosAngle > 0.1 ? cosAngle : 0.1);

  const roofTypes: RoofType[] = ['singleSlope', 'gable', 'hip'];

  return (
    <div className="space-y-8">
      {/* Description */}
      <p className="text-timber-600">
        Çatı tipini ve eğim açısını seçin. Çatı tipi hem estetiği hem de
        işlevselliği etkiler.
      </p>

      {/* Roof type selection */}
      <div>
        <h3 className="text-sm font-semibold text-timber-700 mb-3">
          Çatı Tipi
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {roofTypes.map((type) => {
            const isSelected = type === roofType;
            return (
              <Card
                key={type}
                variant="default"
                isClickable
                isSelected={isSelected}
                onClick={() => setRoofType(type)}
                className="p-6 text-center"
              >
                {/* Roof visualization */}
                <div className="w-24 h-16 mx-auto mb-4 relative">
                  {/* Base */}
                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-amber-700 rounded" />

                  {/* Roof shape */}
                  {type === 'singleSlope' && (
                    <div
                      className="absolute bottom-8 left-0 right-0 h-6 bg-amber-900"
                      style={{
                        clipPath: 'polygon(0 100%, 100% 60%, 100% 100%)',
                      }}
                    />
                  )}
                  {type === 'gable' && (
                    <div
                      className="absolute bottom-8 left-0 right-0 h-8 bg-amber-900"
                      style={{
                        clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                      }}
                    />
                  )}
                  {type === 'hip' && (
                    <div
                      className="absolute bottom-8 left-0 right-0 h-8 bg-amber-900"
                      style={{
                        clipPath: 'polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)',
                      }}
                    />
                  )}
                </div>

                <h3 className="text-lg font-bold text-timber-900 mb-1">
                  {ROOF_LABELS[type]}
                </h3>
                <p className="text-sm text-timber-600 mb-2">
                  {ROOF_DESCRIPTIONS[type]}
                </p>
                <div className="text-xs text-timber-500">
                  Alan çarpanı: ×{ROOF_AREA_MULTIPLIERS[type].toFixed(2)}
                </div>

                {isSelected && (
                  <div className="mt-3 py-1.5 bg-accent-orange/10 rounded-lg text-accent-orange text-sm font-semibold">
                    Seçildi
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      {/* Roof angle slider */}
      <div className="max-w-xl mx-auto">
        <Slider
          label="Çatı Eğimi"
          value={roofAngle}
          min={DIMENSION_CONSTRAINTS.minRoofAngle}
          max={DIMENSION_CONSTRAINTS.maxRoofAngle}
          step={1}
          suffix="°"
          onChange={(e) => setRoofAngle(parseInt(e.target.value))}
        />
      </div>

      {/* Angle presets */}
      <div className="flex justify-center gap-3">
        {[15, 25, 35, 45].map((angle) => (
          <button
            key={angle}
            onClick={() => setRoofAngle(angle)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              roofAngle === angle
                ? 'bg-accent-orange text-white'
                : 'bg-timber-100 text-timber-700 hover:bg-timber-200'
            }`}
          >
            {angle}°
          </button>
        ))}
      </div>

      {/* Stats */}
      <Card variant="glass" className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <Home className="w-5 h-5 text-accent-orange" />
          <h3 className="font-semibold text-timber-900">Çatı Hesaplamaları</h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 text-center">
          <div>
            <div className="text-sm text-timber-500">Taban Alanı</div>
            <div className="text-lg font-bold text-timber-900">
              {grossArea.toFixed(1)} m²
            </div>
          </div>
          <div>
            <div className="text-sm text-timber-500">Çatı Alanı</div>
            <div className="text-lg font-bold text-accent-orange">
              {roofArea.toFixed(1)} m²
            </div>
          </div>
          <div>
            <div className="text-sm text-timber-500">Eğim Açısı</div>
            <div className="text-lg font-bold text-timber-900">{roofAngle}°</div>
          </div>
          <div>
            <div className="text-sm text-timber-500">Çatı Tipi</div>
            <div className="text-lg font-bold text-timber-900">
              {ROOF_LABELS[roofType]}
            </div>
          </div>
        </div>
      </Card>

      {/* Tips based on roof type */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <h4 className="font-semibold text-amber-800 mb-2">
          {ROOF_LABELS[roofType]} Hakkında
        </h4>
        <p className="text-sm text-amber-700">
          {roofType === 'singleSlope' &&
            'Tek eğimli çatılar modern tasarımlarda popülerdir ve yağmur suyunu tek yönde toplar. Güneş paneli montajı için idealdir.'}
          {roofType === 'gable' &&
            'Beşik çatı, en yaygın çatı tipidir. İyi havalandırma sağlar ve çatı katı kullanımına olanak tanır.'}
          {roofType === 'hip' &&
            'Kırma çatı, dört yönde eğimli olması sayesinde rüzgara karşı en dayanıklı çatı tipidir. Kar yükünü eşit dağıtır.'}
        </p>
      </div>
    </div>
  );
}
