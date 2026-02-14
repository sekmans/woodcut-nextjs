'use client';

import { useWizardStore } from '@/lib/store/wizardStore';
import { Card } from '@/components/ui/Card';
import type { LogThickness } from '@/lib/types/cabin';
import {
  LOG_THICKNESS_LABELS,
  LOG_THICKNESS_DESCRIPTIONS,
  WOOD_TYPE_LABELS,
} from '@/lib/constants/pricing';
import { formatM3 } from '@/lib/utils/formatters';
import { TreeDeciduous, Thermometer, Shield } from 'lucide-react';

export function Step7Material() {
  const { cabin, setLogThickness, calculations } = useWizardStore();
  const { logThickness, woodType } = cabin;

  const thicknesses: LogThickness[] = [10, 14, 18, 22];

  // Insulation ratings
  const insulationRating: Record<LogThickness, number> = {
    10: 2,
    14: 3,
    18: 4,
    22: 5,
  };

  return (
    <div className="space-y-8">
      {/* Description */}
      <p className="text-timber-600">
        Kütük kalınlığını seçin. Kalınlık, yalıtım performansını ve toplam
        malzeme miktarını belirler.
      </p>

      {/* Log thickness selection */}
      <div>
        <h3 className="text-sm font-semibold text-timber-700 mb-3">
          Kütük Kalınlığı
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-4">
          {thicknesses.map((thickness) => {
            const isSelected = thickness === logThickness;
            return (
              <Card
                key={thickness}
                variant="default"
                isClickable
                isSelected={isSelected}
                onClick={() => setLogThickness(thickness)}
                className="p-4 text-center"
              >
                {/* Visual thickness representation */}
                <div className="w-full h-8 mb-3 flex items-center justify-center">
                  <div
                    className="bg-gradient-to-r from-amber-600 to-amber-800 rounded transition-all duration-300"
                    style={{
                      width: `${(thickness / 22) * 100}%`,
                      height: `${(thickness / 22) * 100}%`,
                      minWidth: '20%',
                      minHeight: '40%',
                    }}
                  />
                </div>

                <div className="text-2xl font-bold text-timber-900">
                  {thickness} cm
                </div>
                <div className="text-sm font-medium text-timber-700">
                  {LOG_THICKNESS_LABELS[thickness].split(' - ')[1]}
                </div>
                <div className="text-xs text-timber-500 mt-1">
                  {LOG_THICKNESS_DESCRIPTIONS[thickness]}
                </div>

                {/* Insulation indicator */}
                <div className="mt-3 flex items-center justify-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-4 rounded-sm ${
                        i < insulationRating[thickness]
                          ? 'bg-accent-green'
                          : 'bg-timber-200'
                      }`}
                    />
                  ))}
                </div>
                <div className="text-xs text-timber-500 mt-1">Yalıtım</div>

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

      {/* Wood type info */}
      <Card variant="glass" className="p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center">
            <TreeDeciduous className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-timber-900">
              {WOOD_TYPE_LABELS[woodType]}
            </h3>
            <p className="text-sm text-timber-600">
              Yüksek kaliteli Kuzey Avrupa ladini
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-4 text-sm">
          <div>
            <div className="text-timber-500">Yoğunluk</div>
            <div className="font-bold text-timber-900">450 kg/m³</div>
          </div>
          <div>
            <div className="text-timber-500">Menşei</div>
            <div className="font-bold text-timber-900">Kuzey Avrupa</div>
          </div>
        </div>
      </Card>

      {/* Material calculation */}
      {calculations && (
        <Card variant="elevated" className="p-6">
          <h3 className="font-semibold text-timber-900 mb-4">
            Tahmini Malzeme Hesabı
          </h3>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-timber-600">Duvar kerestesi</span>
              <span className="font-medium">{formatM3(calculations.wallM3)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-timber-600">Çatı kerestesi</span>
              <span className="font-medium">{formatM3(calculations.roofM3)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-timber-600">Zemin kerestesi</span>
              <span className="font-medium">{formatM3(calculations.floorM3)}</span>
            </div>
            <div className="border-t border-timber-200 pt-3 flex justify-between items-center">
              <span className="font-semibold text-timber-800">
                Toplam Kereste
              </span>
              <span className="text-xl font-bold text-accent-orange">
                {formatM3(calculations.totalM3)}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-timber-500">Tahmini ağırlık</span>
              <span className="font-medium text-timber-700">
                ~{(calculations.totalM3 * 450).toFixed(0)} kg
              </span>
            </div>
          </div>
        </Card>
      )}

      {/* Benefits of thicker logs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl">
          <Thermometer className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="font-semibold text-blue-800">Termal Yalıtım</h4>
            <p className="text-sm text-blue-700">
              Kalın kütükler daha iyi ısı yalıtımı sağlar, enerji maliyetlerini
              düşürür.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 p-4 bg-green-50 rounded-xl">
          <Shield className="w-5 h-5 text-green-600 mt-0.5" />
          <div>
            <h4 className="font-semibold text-green-800">Yapısal Dayanıklılık</h4>
            <p className="text-sm text-green-700">
              Kalın duvarlar daha sağlam bir yapı ve uzun ömür sunar.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
