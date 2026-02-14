'use client';

import { useWizardStore } from '@/lib/store/wizardStore';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { User, Phone, Mail, MapPin, FileText } from 'lucide-react';

export function Step9Contact() {
  const { cabin, setCustomerInfo } = useWizardStore();
  const { customerInfo } = cabin;

  return (
    <div className="space-y-8">
      {/* Description */}
      <p className="text-timber-600">
        Teklif almak için iletişim bilgilerinizi girin. Bu bilgiler sadece sizinle
        iletişim kurmak için kullanılacaktır.
      </p>

      {/* Contact form */}
      <Card variant="default" className="p-6">
        <div className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-timber-700 mb-1.5">Ad Soyad</label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-timber-400">
                <User className="w-5 h-5" />
              </div>
              <Input
                placeholder="Örn: Ahmet Yılmaz"
                value={customerInfo.name}
                onChange={(e) => setCustomerInfo({ name: e.target.value })}
                className="!pl-12"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-timber-700 mb-1.5">Telefon</label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-timber-400">
                <Phone className="w-5 h-5" />
              </div>
              <Input
                type="tel"
                placeholder="Örn: 0532 123 4567"
                value={customerInfo.phone}
                onChange={(e) => setCustomerInfo({ phone: e.target.value })}
                className="!pl-12"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-timber-700 mb-1.5">E-posta</label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-timber-400">
                <Mail className="w-5 h-5" />
              </div>
              <Input
                type="email"
                placeholder="Örn: ahmet@email.com"
                value={customerInfo.email}
                onChange={(e) => setCustomerInfo({ email: e.target.value })}
                className="!pl-12"
              />
            </div>
          </div>

          {/* City */}
          <div>
            <label className="block text-sm font-medium text-timber-700 mb-1.5">Şehir</label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-timber-400">
                <MapPin className="w-5 h-5" />
              </div>
              <Input
                placeholder="Örn: İstanbul"
                value={customerInfo.city}
                onChange={(e) => setCustomerInfo({ city: e.target.value })}
                className="!pl-12"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-timber-700 mb-1.5">
              <FileText className="w-4 h-4 inline mr-2" />
              Notlar (Opsiyonel)
            </label>
            <textarea
              placeholder="Projenizle ilgili özel istekleriniz veya sorularınız..."
              value={customerInfo.notes}
              onChange={(e) => setCustomerInfo({ notes: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-timber-200 text-timber-900 placeholder-timber-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent-orange focus:border-transparent hover:border-timber-300 resize-none"
            />
          </div>
        </div>
      </Card>

      {/* Privacy note */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <h4 className="font-semibold text-blue-800 mb-2">Gizlilik</h4>
        <p className="text-sm text-blue-700">
          Bilgileriniz gizli tutulacak ve yalnızca teklif sürecinde sizinle
          iletişim kurmak amacıyla kullanılacaktır. Üçüncü taraflarla
          paylaşılmayacaktır.
        </p>
      </div>

      {/* Preview of entered info */}
      {(customerInfo.name || customerInfo.phone || customerInfo.email) && (
        <Card variant="glass" className="p-6">
          <h3 className="font-semibold text-timber-900 mb-3">Girilen Bilgiler</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-sm">
            {customerInfo.name && (
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-timber-500" />
                <span className="text-timber-900">{customerInfo.name}</span>
              </div>
            )}
            {customerInfo.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-timber-500" />
                <span className="text-timber-900">{customerInfo.phone}</span>
              </div>
            )}
            {customerInfo.email && (
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-timber-500" />
                <span className="text-timber-900">{customerInfo.email}</span>
              </div>
            )}
            {customerInfo.city && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-timber-500" />
                <span className="text-timber-900">{customerInfo.city}</span>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
