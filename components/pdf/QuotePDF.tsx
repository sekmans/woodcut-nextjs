'use client';

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from '@react-pdf/renderer';
import type { CabinState, CabinCalculation } from '@/lib/types/cabin';
import {
  FOUNDATION_LABELS,
  ROOF_LABELS,
  LOG_THICKNESS_LABELS,
  WOOD_TYPE_LABELS,
} from '@/lib/constants/pricing';

// PDF Styles
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#2C1810',
  },
  header: {
    backgroundColor: '#EA580C',
    padding: 20,
    marginBottom: 20,
    marginLeft: -40,
    marginRight: -40,
    marginTop: -40,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 4,
    opacity: 0.9,
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2C1810',
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0D5C4',
    paddingBottom: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  label: {
    color: '#9A8C7D',
  },
  value: {
    fontWeight: 'bold',
    color: '#2C1810',
  },
  highlight: {
    backgroundColor: '#FEF3C7',
    padding: 10,
    marginTop: 10,
    borderRadius: 4,
  },
  highlightText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#EA580C',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: '#E0D5C4',
    paddingTop: 10,
  },
  footerText: {
    fontSize: 8,
    color: '#9A8C7D',
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridItem: {
    width: '50%',
    paddingVertical: 4,
  },
});

// Format helpers
const formatNumber = (value: number, decimals: number = 2): string => {
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

const formatDate = (): string => {
  return new Intl.DateTimeFormat('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
};

interface QuotePDFProps {
  cabin: CabinState;
  calculations: CabinCalculation;
}

export default function QuotePDF({
  cabin,
  calculations,
}: QuotePDFProps) {
  const { customerInfo, dimensions, foundationType, roofType, roofAngle, logThickness, woodType, doors, windows, rooms } = cabin;

  // Calculate room counts from rooms array
  const roomCount = rooms.filter(r => r.type !== 'bathroom').length;
  const bathroomCount = rooms.filter(r => r.type === 'bathroom').length;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Kutuk Ev Teklifi</Text>
          <Text style={styles.headerSubtitle}>
            TimberWizard - {formatDate()}
          </Text>
        </View>

        {/* Customer Information */}
        {customerInfo.name && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Musteri Bilgileri</Text>
            {customerInfo.name && (
              <View style={styles.row}>
                <Text style={styles.label}>Ad Soyad:</Text>
                <Text style={styles.value}>{customerInfo.name}</Text>
              </View>
            )}
            {customerInfo.phone && (
              <View style={styles.row}>
                <Text style={styles.label}>Telefon:</Text>
                <Text style={styles.value}>{customerInfo.phone}</Text>
              </View>
            )}
            {customerInfo.email && (
              <View style={styles.row}>
                <Text style={styles.label}>E-posta:</Text>
                <Text style={styles.value}>{customerInfo.email}</Text>
              </View>
            )}
            {customerInfo.city && (
              <View style={styles.row}>
                <Text style={styles.label}>Sehir:</Text>
                <Text style={styles.value}>{customerInfo.city}</Text>
              </View>
            )}
          </View>
        )}

        {/* Project Specifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Proje Ozellikleri</Text>
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <View style={styles.row}>
                <Text style={styles.label}>Boyutlar:</Text>
                <Text style={styles.value}>
                  {dimensions.width}m x {dimensions.length}m
                </Text>
              </View>
            </View>
            <View style={styles.gridItem}>
              <View style={styles.row}>
                <Text style={styles.label}>Duvar Yuksekligi:</Text>
                <Text style={styles.value}>{dimensions.wallHeight}m</Text>
              </View>
            </View>
            <View style={styles.gridItem}>
              <View style={styles.row}>
                <Text style={styles.label}>Temel Tipi:</Text>
                <Text style={styles.value}>{FOUNDATION_LABELS[foundationType]}</Text>
              </View>
            </View>
            <View style={styles.gridItem}>
              <View style={styles.row}>
                <Text style={styles.label}>Cati Tipi:</Text>
                <Text style={styles.value}>
                  {ROOF_LABELS[roofType]} ({roofAngle} derece)
                </Text>
              </View>
            </View>
            <View style={styles.gridItem}>
              <View style={styles.row}>
                <Text style={styles.label}>Kutuk Kalinligi:</Text>
                <Text style={styles.value}>{logThickness}cm</Text>
              </View>
            </View>
            <View style={styles.gridItem}>
              <View style={styles.row}>
                <Text style={styles.label}>Ic Duvar Kalinligi:</Text>
                <Text style={styles.value}>{cabin.interiorWallThickness}cm</Text>
              </View>
            </View>
            <View style={styles.gridItem}>
              <View style={styles.row}>
                <Text style={styles.label}>Ahsap Cinsi:</Text>
                <Text style={styles.value}>{WOOD_TYPE_LABELS[woodType]}</Text>
              </View>
            </View>
            <View style={styles.gridItem}>
              <View style={styles.row}>
                <Text style={styles.label}>Oda Sayisi:</Text>
                <Text style={styles.value}>{roomCount}</Text>
              </View>
            </View>
            <View style={styles.gridItem}>
              <View style={styles.row}>
                <Text style={styles.label}>Banyo Sayisi:</Text>
                <Text style={styles.value}>{bathroomCount}</Text>
              </View>
            </View>
            <View style={styles.gridItem}>
              <View style={styles.row}>
                <Text style={styles.label}>Kapi Sayisi:</Text>
                <Text style={styles.value}>{doors.length}</Text>
              </View>
            </View>
            <View style={styles.gridItem}>
              <View style={styles.row}>
                <Text style={styles.label}>Pencere Sayisi:</Text>
                <Text style={styles.value}>{windows.length}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Calculations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hesaplamalar</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Brut Alan:</Text>
            <Text style={styles.value}>{formatNumber(calculations.grossArea)} m2</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Net Alan (Ic):</Text>
            <Text style={styles.value}>{formatNumber(calculations.netArea)} m2</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Cati Alani:</Text>
            <Text style={styles.value}>{formatNumber(calculations.roofArea)} m2</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Duvar Kerestesi:</Text>
            <Text style={styles.value}>{formatNumber(calculations.wallM3)} m3</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Ic Duvar Kerestesi:</Text>
            <Text style={styles.value}>{formatNumber(calculations.interiorWallM3)} m3</Text>
          </View>
          {calculations.gableWallM3 > 0 && (
            <View style={styles.row}>
              <Text style={styles.label}>Cati Dolgu Kerestesi:</Text>
              <Text style={styles.value}>{formatNumber(calculations.gableWallM3)} m3</Text>
            </View>
          )}
          <View style={styles.row}>
            <Text style={styles.label}>Cati Kerestesi:</Text>
            <Text style={styles.value}>{formatNumber(calculations.roofM3)} m3</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Zemin Kerestesi:</Text>
            <Text style={styles.value}>{formatNumber(calculations.floorM3)} m3</Text>
          </View>
          <View style={styles.highlight}>
            <Text style={styles.highlightText}>
              Toplam Kereste: {formatNumber(calculations.totalM3)} m3
            </Text>
          </View>
        </View>

        {/* Notes */}
        {customerInfo.notes && (
          <View style={[styles.section, { marginTop: 15 }]}>
            <Text style={styles.sectionTitle}>Notlar</Text>
            <Text style={styles.label}>{customerInfo.notes}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Bu belge bilgi amaclidir. Detayli proje icin iletisime geciniz.
          </Text>
          <Text style={styles.footerText}>
            TimberWizard | info@timberwizard.com
          </Text>
        </View>
      </Page>
    </Document>
  );
}
