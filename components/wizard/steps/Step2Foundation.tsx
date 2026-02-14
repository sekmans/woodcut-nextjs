'use client';

import { useWizardStore } from '@/lib/store/wizardStore';
import { Card } from '@/components/ui/Card';
import type { FoundationType } from '@/lib/types/cabin';
import {
  FOUNDATION_LABELS,
  FOUNDATION_DESCRIPTIONS,
} from '@/lib/constants/pricing';
import { Layers, TreeDeciduous, Wrench } from 'lucide-react';

const FOUNDATION_ICONS: Record<FoundationType, React.ReactNode> = {
  concrete: <Layers className="w-8 h-8" />,
  wood: <TreeDeciduous className="w-8 h-8" />,
  screw: <Wrench className="w-8 h-8" />,
};

const FOUNDATION_COLORS: Record<FoundationType, string> = {
  concrete: 'from-gray-500 to-gray-700',
  wood: 'from-amber-600 to-amber-800',
  screw: 'from-blue-500 to-blue-700',
};

export function Step2Foundation() {
  const { cabin, setFoundationType } = useWizardStore();
  const { foundationType } = cabin;

  const foundationTypes: FoundationType[] = ['concrete', 'wood', 'screw'];

  return (
    <div className="space-y-8">
      {/* Description */}
      <p className="text-timber-600">
        Evinizin temelini seçin. Her temel tipinin kendine özgü avantajları vardır.
      </p>

      {/* Foundation options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        {foundationTypes.map((type) => {
          const isSelected = type === foundationType;
          return (
            <Card
              key={type}
              variant="default"
              isClickable
              isSelected={isSelected}
              onClick={() => setFoundationType(type)}
              className="p-6 text-center"
            >
              {/* Icon */}
              <div
                className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${FOUNDATION_COLORS[type]} flex items-center justify-center text-white`}
              >
                {FOUNDATION_ICONS[type]}
              </div>

              {/* Title */}
              <h3 className="text-lg font-bold text-timber-900 mb-2">
                {FOUNDATION_LABELS[type]}
              </h3>

              {/* Description */}
              <p className="text-sm text-timber-600">
                {FOUNDATION_DESCRIPTIONS[type]}
              </p>

              {/* Selection indicator */}
              {isSelected && (
                <div className="mt-4 py-2 bg-accent-orange/10 rounded-lg text-accent-orange text-sm font-semibold">
                  Seçildi
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Selected foundation details */}
      <Card variant="glass" className="p-6">
        <h3 className="font-semibold text-timber-900 mb-3">
          Seçilen Temel: {FOUNDATION_LABELS[foundationType]}
        </h3>
        <div className="text-sm">
          <span className="text-timber-600">Özellikler:</span>
          <ul className="mt-2 space-y-1 text-timber-800">
            {foundationType === 'concrete' && (
              <>
                <li>• Yüksek taşıma kapasitesi</li>
                <li>• Uzun ömürlü (50+ yıl)</li>
                <li>• Nemden koruma</li>
              </>
            )}
            {foundationType === 'wood' && (
              <>
                <li>• Çevre dostu malzeme</li>
                <li>• Ekonomik çözüm</li>
                <li>• Kolay taşınabilirlik</li>
              </>
            )}
            {foundationType === 'screw' && (
              <>
                <li>• Hızlı montaj (1 gün)</li>
                <li>• Eğimli arazi uyumu</li>
                <li>• Minimum toprak işi</li>
              </>
            )}
          </ul>
        </div>
      </Card>
    </div>
  );
}
