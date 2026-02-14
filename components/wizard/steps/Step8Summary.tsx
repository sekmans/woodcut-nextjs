'use client';

import { useEffect } from 'react';
import { useWizardStore } from '@/lib/store/wizardStore';
import { Card } from '@/components/ui/Card';
import {
  formatM2,
  formatM3,
  formatMeter,
} from '@/lib/utils/formatters';
import {
  FOUNDATION_LABELS,
  ROOF_LABELS,
  LOG_THICKNESS_LABELS,
  WOOD_TYPE_LABELS,
} from '@/lib/constants/pricing';
import {
  Ruler,
  Layers,
  Home,
  DoorOpen,
  Square,
  Triangle,
  TreeDeciduous,
  AlertTriangle,
} from 'lucide-react';

export function Step8Summary() {
  const { cabin, calculations, warnings, calculateAll } =
    useWizardStore();

  // Recalculate on mount
  useEffect(() => {
    calculateAll();
  }, [calculateAll]);

  if (!calculations) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-timber-500">Hesaplanıyor...</div>
      </div>
    );
  }

  const { dimensions, foundationType, roofType, logThickness, woodType, doors, windows, rooms } = cabin;

  // Calculate room counts from rooms array
  const roomCount = rooms.filter(r => r.type !== 'bathroom').length;
  const bathroomCount = rooms.filter(r => r.type === 'bathroom').length;

  return (
    <div className="space-y-6">
      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h3 className="font-semibold text-amber-800">Uyarılar</h3>
          </div>
          <ul className="space-y-1">
            {warnings.map((warning, index) => (
              <li key={index} className="text-sm text-amber-700">
                • {warning}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Configuration summary */}
      <Card variant="default" className="p-6">
        <h3 className="font-semibold text-timber-900 mb-4">Proje Özellikleri</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-4">
          <SummaryItem
            icon={<Ruler className="w-4 h-4" />}
            label="Boyutlar"
            value={`${dimensions.width}m × ${dimensions.length}m`}
          />
          <SummaryItem
            icon={<Home className="w-4 h-4" />}
            label="Duvar Yüksekliği"
            value={formatMeter(dimensions.wallHeight)}
          />
          <SummaryItem
            icon={<Layers className="w-4 h-4" />}
            label="Temel"
            value={FOUNDATION_LABELS[foundationType]}
          />
          <SummaryItem
            icon={<Triangle className="w-4 h-4" />}
            label="Çatı"
            value={`${ROOF_LABELS[roofType]} (${cabin.roofAngle}°)`}
          />
          <SummaryItem
            icon={<TreeDeciduous className="w-4 h-4" />}
            label="Dış Duvar"
            value={`${logThickness}cm ${WOOD_TYPE_LABELS[woodType]}`}
          />
          <SummaryItem
            icon={<Layers className="w-4 h-4" />}
            label="İç Duvar"
            value={`${cabin.interiorWallThickness}cm`}
          />
          <SummaryItem
            icon={<DoorOpen className="w-4 h-4" />}
            label="Kapılar"
            value={`${doors.length} adet`}
          />
          <SummaryItem
            icon={<Square className="w-4 h-4" />}
            label="Pencereler"
            value={`${windows.length} adet`}
          />
          <SummaryItem
            icon={<Home className="w-4 h-4" />}
            label="Oda Sayısı"
            value={`${roomCount} oda, ${bathroomCount} banyo`}
          />
        </div>
      </Card>

      {/* Calculations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {/* Area calculations */}
        <Card variant="default" className="p-6">
          <h3 className="font-semibold text-timber-900 mb-4">Alan Hesapları</h3>
          <div className="space-y-3">
            <CalcRow label="Brüt Alan" value={formatM2(calculations.grossArea)} />
            <CalcRow label="Net Alan (İç)" value={formatM2(calculations.netArea)} />
            <CalcRow label="Çatı Alanı" value={formatM2(calculations.roofArea)} />
            <CalcRow label="Duvar Çevresi" value={formatMeter(calculations.wallPerimeter)} />
          </div>
        </Card>

        {/* Volume calculations */}
        <Card variant="default" className="p-6">
          <h3 className="font-semibold text-timber-900 mb-4">Hacim Hesapları</h3>
          <div className="space-y-3">
            <CalcRow label="Duvar Kerestesi" value={formatM3(calculations.wallM3)} />
            <CalcRow label="İç Duvar Kerestesi" value={formatM3(calculations.interiorWallM3)} />
            {calculations.gableWallM3 > 0 && (
              <CalcRow label="Çatı Dolgu Kerestesi" value={formatM3(calculations.gableWallM3)} />
            )}
            <CalcRow label="Çatı Kerestesi" value={formatM3(calculations.roofM3)} />
            <CalcRow label="Zemin Kerestesi" value={formatM3(calculations.floorM3)} />
            <div className="border-t border-timber-200 pt-3">
              <CalcRow
                label="Toplam Kereste"
                value={formatM3(calculations.totalM3)}
                highlight
              />
            </div>
          </div>
        </Card>
      </div>

    </div>
  );
}

// Helper components
function SummaryItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <div className="w-8 h-8 rounded-lg bg-timber-100 flex items-center justify-center text-timber-600">
        {icon}
      </div>
      <div>
        <div className="text-xs text-timber-500">{label}</div>
        <div className="font-medium text-timber-900">{value}</div>
      </div>
    </div>
  );
}

function CalcRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between items-center">
      <span className={highlight ? 'font-semibold text-timber-900' : 'text-timber-600'}>
        {label}
      </span>
      <span className={highlight ? 'font-bold text-accent-orange text-lg' : 'font-medium text-timber-900'}>
        {value}
      </span>
    </div>
  );
}

