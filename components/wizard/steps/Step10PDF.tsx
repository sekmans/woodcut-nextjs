'use client';

import { useState, useEffect } from 'react';
import { useWizardStore } from '@/lib/store/wizardStore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { formatM2, formatM3, formatDate } from '@/lib/utils/formatters';
import {
  FOUNDATION_LABELS,
  ROOF_LABELS,
  LOG_THICKNESS_LABELS,
} from '@/lib/constants/pricing';
import { FileDown, CheckCircle2, Printer, Share2 } from 'lucide-react';
import dynamic from 'next/dynamic';

// Dynamic import for PDF to avoid SSR issues
const PDFDownloadLink = dynamic(
  () => import('@react-pdf/renderer').then((mod) => mod.PDFDownloadLink),
  { ssr: false }
);

const QuotePDF = dynamic(() => import('@/components/pdf/QuotePDF'), {
  ssr: false,
});

export function Step10PDF() {
  const { cabin, calculations, calculateAll } = useWizardStore();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    calculateAll();
  }, [calculateAll]);

  if (!calculations) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-timber-500">Hesaplanıyor...</div>
      </div>
    );
  }

  const { customerInfo, dimensions, foundationType, roofType, logThickness } = cabin;

  return (
    <div className="space-y-8">
      {/* Success message */}
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent-green/10 flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8 text-accent-green" />
        </div>
        <h3 className="text-xl font-bold text-timber-900 mb-2">
          Tasarımınız Hazır!
        </h3>
        <p className="text-timber-600">
          Kütük ev tasarımınız tamamlandı. PDF olarak indirebilir veya
          paylaşabilirsiniz.
        </p>
      </div>

      {/* PDF Preview */}
      <Card variant="elevated" className="p-6">
        <div className="border border-timber-200 rounded-lg p-6 bg-white">
          {/* PDF Header */}
          <div className="border-b border-timber-200 pb-4 mb-4">
            <h2 className="text-2xl font-bold text-timber-900">
              Kütük Ev Teklifi
            </h2>
            <p className="text-timber-500">TimberWizard - {formatDate(new Date())}</p>
          </div>

          {/* Customer info */}
          {customerInfo.name && (
            <div className="mb-4">
              <h4 className="font-semibold text-timber-800 mb-2">
                Müşteri Bilgileri
              </h4>
              <div className="text-sm text-timber-600 space-y-1">
                {customerInfo.name && <p>Ad Soyad: {customerInfo.name}</p>}
                {customerInfo.phone && <p>Telefon: {customerInfo.phone}</p>}
                {customerInfo.email && <p>E-posta: {customerInfo.email}</p>}
                {customerInfo.city && <p>Şehir: {customerInfo.city}</p>}
              </div>
            </div>
          )}

          {/* Project summary */}
          <div className="mb-4">
            <h4 className="font-semibold text-timber-800 mb-2">
              Proje Özellikleri
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <div className="text-timber-600">Boyutlar:</div>
              <div className="text-timber-900">
                {dimensions.width}m × {dimensions.length}m × {dimensions.wallHeight}m
              </div>
              <div className="text-timber-600">Temel:</div>
              <div className="text-timber-900">{FOUNDATION_LABELS[foundationType]}</div>
              <div className="text-timber-600">Çatı:</div>
              <div className="text-timber-900">
                {ROOF_LABELS[roofType]} ({cabin.roofAngle}°)
              </div>
              <div className="text-timber-600">Kütük:</div>
              <div className="text-timber-900">{LOG_THICKNESS_LABELS[logThickness]}</div>
            </div>
          </div>

          {/* Calculations */}
          <div className="mb-4">
            <h4 className="font-semibold text-timber-800 mb-2">Hesaplamalar</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <div className="text-timber-600">Brüt Alan:</div>
              <div className="text-timber-900">{formatM2(calculations.grossArea)}</div>
              <div className="text-timber-600">Toplam Kereste:</div>
              <div className="text-timber-900 font-semibold">
                {formatM3(calculations.totalM3)}
              </div>
            </div>
          </div>

        </div>
      </Card>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
        {isClient && (
          <PDFDownloadLink
            document={
              <QuotePDF
                cabin={cabin}
                calculations={calculations}
              />
            }
            fileName={`kutuk-ev-teklif-${Date.now()}.pdf`}
          >
            {({ loading }) => (
              <Button variant="primary" size="lg" disabled={loading}>
                <FileDown className="w-5 h-5 mr-2" />
                {loading ? 'PDF Hazırlanıyor...' : 'PDF İndir'}
              </Button>
            )}
          </PDFDownloadLink>
        )}

        <Button variant="outline" size="lg" onClick={() => window.print()}>
          <Printer className="w-5 h-5 mr-2" />
          Yazdır
        </Button>

        <Button
          variant="outline"
          size="lg"
          onClick={() => {
            if (navigator.share) {
              navigator.share({
                title: 'Kütük Ev Teklifi',
                text: `${dimensions.width}m × ${dimensions.length}m kütük ev tasarımı`,
              });
            }
          }}
        >
          <Share2 className="w-5 h-5 mr-2" />
          Paylaş
        </Button>
      </div>

      {/* Next steps */}
      <Card variant="glass" className="p-6">
        <h3 className="font-semibold text-timber-900 mb-3">Sonraki Adımlar</h3>
        <ul className="space-y-2 text-sm text-timber-600">
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-accent-orange text-white flex items-center justify-center text-xs flex-shrink-0">
              1
            </span>
            <span>PDF teklifinizi indirin ve inceleyin</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-accent-orange text-white flex items-center justify-center text-xs flex-shrink-0">
              2
            </span>
            <span>Sorularınız için bizimle iletişime geçin</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-accent-orange text-white flex items-center justify-center text-xs flex-shrink-0">
              3
            </span>
            <span>Detaylı keşif ve proje çizimi için randevu alın</span>
          </li>
        </ul>
      </Card>

      {/* Contact info */}
      <div className="text-center text-sm text-timber-500">
        <p>İletişim: info@timberwizard.com | +90 (212) 123 4567</p>
      </div>
    </div>
  );
}
