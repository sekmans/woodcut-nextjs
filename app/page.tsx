import Link from 'next/link';
import {
  Home,
  Package,
  Scissors,
  Eye,
  Calculator,
  FileText,
  Globe,
  ArrowRight,
} from 'lucide-react';

// ── Wizard Card ────────────────────────────────────────────

function WizardCard({
  title,
  description,
  icon: Icon,
  href,
  gradient,
  borderColor,
  stats,
  disabled,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  gradient: string;
  borderColor: string;
  stats: string[];
  disabled?: boolean;
}) {
  const content = (
    <div
      className={`group relative rounded-2xl bg-white border-2 ${borderColor}
        overflow-hidden transition-all duration-300
        ${disabled ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-timber-lg hover:-translate-y-1 cursor-pointer'}`}
    >
      {/* Gradient header */}
      <div className={`${gradient} p-6 md:p-8`}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <Icon className="w-7 h-7 text-white" />
          </div>
          <div>
            <h3 className="text-xl md:text-2xl font-bold text-white">{title}</h3>
            {disabled && (
              <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium bg-white/30 text-white rounded-full">
                Yakında
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 md:p-8">
        <p className="text-timber-600 mb-6 leading-relaxed">{description}</p>

        {/* Stats badges */}
        <div className="flex flex-wrap gap-2 mb-6">
          {stats.map((stat) => (
            <span
              key={stat}
              className="px-3 py-1 text-xs font-medium bg-timber-100 text-timber-700 rounded-full"
            >
              {stat}
            </span>
          ))}
        </div>

        {/* CTA */}
        <div
          className={`flex items-center gap-2 font-semibold text-sm
            ${disabled ? 'text-timber-400' : 'text-timber-900 group-hover:gap-3 transition-all'}`}
        >
          {disabled ? 'Çok Yakında' : 'Tasarlamaya Başla'}
          {!disabled && (
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          )}
        </div>
      </div>
    </div>
  );

  if (disabled) return content;

  return (
    <Link href={href} className="block">
      {content}
    </Link>
  );
}

// ── Feature Card ───────────────────────────────────────────

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl bg-white/60 backdrop-blur-sm border border-timber-200 p-5 text-center">
      <div className="w-10 h-10 mx-auto mb-3 rounded-lg bg-timber-100 flex items-center justify-center">
        <Icon className="w-5 h-5 text-timber-700" />
      </div>
      <h4 className="text-sm font-semibold text-timber-800 mb-1">{title}</h4>
      <p className="text-xs text-timber-500 leading-relaxed">{description}</p>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────

export default function HomePage() {
  return (
    <div className="min-h-screen py-10 px-4 md:py-16">
      <div className="max-w-5xl mx-auto">
        {/* Hero */}
        <header className="text-center mb-12 md:mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-timber-900 mb-3">
            TimberWizard
          </h1>
          <p className="text-lg md:text-xl text-timber-600 font-medium mb-2">
            Ahşap Tasarım Platformu
          </p>
          <p className="text-timber-500 max-w-xl mx-auto">
            Hayalinizdeki ahşap yapıları adım adım tasarlayın, anlık maliyet hesabı alın
          </p>
        </header>

        {/* Wizard Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-16">
          <WizardCard
            title="Kütük Ev Sihirbazı"
            description="Kütük evinizi tasarlayın: boyutlar, temel, iç mekan, çatı, malzeme seçimi ve maliyet hesabı. 3D önizleme ile tasarımınızı canlı görün."
            icon={Home}
            href="/cabin-wizard"
            gradient="bg-gradient-to-br from-accent-orange to-amber-500"
            borderColor="border-orange-200"
            stats={['10 Adım', '3D Önizleme', 'PDF Teklif']}
          />

          <WizardCard
            title="Mobilya Sihirbazı"
            description="Masif ahşap mobilyanızı tasarlayın: dolap, raf, çekmece modülleri. Parametrik boyutlar, kesim listesi ve maliyet hesabı."
            icon={Package}
            href="/furniture-wizard"
            gradient="bg-gradient-to-br from-green-600 to-emerald-500"
            borderColor="border-green-200"
            stats={['3D Sahne', 'Kesim Listesi', 'Maliyet Hesabı']}
          />

          <WizardCard
            title="Kesim Planı"
            description="Masif ahşap parçalarınızı panellere yerleştirin. Damar yönü korumalı optimizasyon ile minimum fire, maksimum verimlilik."
            icon={Scissors}
            href="/kesim-plani"
            gradient="bg-gradient-to-br from-blue-600 to-cyan-500"
            borderColor="border-blue-200"
            stats={['2D Yerleşim', 'Damar Yönü Koruma', 'Panel Optimizasyonu']}
          />
        </div>

        {/* Features */}
        <section>
          <h2 className="text-center text-sm font-semibold text-timber-500 uppercase tracking-wider mb-6">
            Platform Özellikleri
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <FeatureCard
              icon={Eye}
              title="3D Önizleme"
              description="Tasarımınızı gerçek zamanlı 3D görünümde inceleyin"
            />
            <FeatureCard
              icon={Calculator}
              title="Anlık Maliyet"
              description="Her değişiklikte otomatik maliyet hesaplama"
            />
            <FeatureCard
              icon={FileText}
              title="PDF & CSV Çıktısı"
              description="Profesyonel teklif raporu ve kesim listesi"
            />
            <FeatureCard
              icon={Globe}
              title="Türkçe Arayüz"
              description="Tamamen Türkçe, kullanıcı dostu deneyim"
            />
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center mt-16 pt-8 border-t border-timber-200">
          <p className="text-xs text-timber-400">
            TimberWizard &copy; {new Date().getFullYear()}
          </p>
        </footer>
      </div>
    </div>
  );
}
