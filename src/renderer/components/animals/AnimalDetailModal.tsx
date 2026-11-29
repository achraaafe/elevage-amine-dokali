import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import QRCode from 'qrcode';
import {
  X,
  Printer,
  Scale,
  Calendar,
  Award,
  Clock,
  ShieldCheck,
  ShoppingBag,
  User,
  Coins,
  MapPin,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { calculateSheepAge } from '../../utils/age';

interface AnimalDetailModalProps {
  animal: any;
  animals: any[];
  onClose: () => void;
  onRecordWeight?: (animalId: number) => void;
}

export const AnimalDetailModal: React.FC<AnimalDetailModalProps> = ({
  animal,
  animals,
  onClose,
}) => {
  const { t } = useTranslation();
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  const father = animal.fatherId ? animals.find((a) => String(a.id) === String(animal.fatherId)) : null;
  const mother = animal.motherId ? animals.find((a) => String(a.id) === String(animal.motherId)) : null;

  const ageInfo = calculateSheepAge(animal.birthDate);

  useEffect(() => {
    generateQr();
  }, [animal]);

  const generateQr = async () => {
    try {
      const summaryText = [
        t('animal_detail.official_card_header'),
        `----------------------------------------`,
        `${t('animal_detail.tag_label')}${animal.tagNumber}`,
        `${t('animal_detail.name_label')}${animal.name || animal.visualId || t('animal_detail.not_specified')}`,
        `${t('animal_detail.breed_label')}${animal.breed || t('animal_detail.default_breed')}`,
        `${t('animal_detail.sex_label')}${animal.sex === 'M' ? t('animal_detail.ram_label') : t('animal_detail.ewe_label')}`,
        `${t('animal_detail.age_label')}${ageInfo.formattedAge} (${ageInfo.traditionalCategory})`,
        `${t('animal_detail.weight_label')}${animal.currentWeight || 0} ${t('common.kg')}`,
        `${t('animal_detail.aid_status_label')}${ageInfo.isReadyForAid ? t('animal_detail.aid_compliant') : t('animal_detail.aid_growing')}`,
        animal.acquisitionType === 'purchased'
          ? `${t('animal_detail.purchased_at')}${animal.soukName || t('animal_detail.souk')} (${animal.purchasePrice || 0} ${t('common.currency')})`
          : t('animal_detail.born_on_farm_origin'),
        `${t('animal_detail.father_label')}${father ? father.tagNumber : t('animal_detail.not_specified')}`,
        `${t('animal_detail.mother_label')}${mother ? mother.tagNumber : t('animal_detail.not_specified_f')}`,
        t('animal_detail.farm_official'),
      ].join('\n');

      const url = await QRCode.toDataURL(summaryText, {
        width: 180,
        margin: 1,
        color: {
          dark: '#183F32',
          light: '#FFFFFF',
        },
      });
      setQrCodeDataUrl(url);
    } catch (err) {
      console.error('Failed to generate QR Code', err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-card border-2 border-emerald-700/30 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 print:border-none print:shadow-none print:max-w-none">
        
        {/* Top Header / Bar */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-emerald-900/20 via-primary/10 to-transparent">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <div className="w-10 h-10 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-base shadow-md">
              {animal.sex === 'M' ? '♂' : '♀'}
            </div>
            <div>
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <h3 className="text-base font-bold text-foreground font-mono">
                  {animal.tagNumber}
                </h3>
                <span className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/20">
                  {ageInfo.categoryArabic}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                {t('animal_detail.passport_title')}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 rtl:space-x-reverse print:hidden">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 rtl:space-x-reverse bg-primary text-primary-foreground hover:bg-primary/90 px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{t('animal_detail.print_pdf')}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-muted-foreground hover:bg-accent cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Passport Body */}
        <div className="p-6 space-y-6">
          
          {/* Main Identity Box with Official Badge and QR Code */}
          <div className="bg-gradient-to-br from-emerald-950/10 via-accent/30 to-background border-2 border-primary/20 rounded-2xl p-5 shadow-xs relative overflow-hidden">
            <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
              
              {/* Left Info Column */}
              <div className="space-y-3 flex-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xl font-bold text-foreground">
                    {animal.name ? animal.name : t('animal_detail.sheep_sardi')}
                  </span>
                  <span className="bg-primary/10 text-primary font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                    {t('animal_detail.pure_breed')}
                  </span>
                  <span className="bg-emerald-500/10 text-emerald-600 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                    {animal.status === 'active' ? t('animal_detail.alive_status') : animal.status}
                  </span>
                </div>

                {/* Key specs grid */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-1">
                  <div>
                    <span className="text-muted-foreground text-[11px] block">{t('animal_detail.category_age')}</span>
                    <strong className="text-foreground text-xs flex items-center space-x-1 rtl:space-x-reverse mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-primary" />
                      <span>{ageInfo.formattedAge}</span>
                    </strong>
                    <span className="text-primary font-semibold text-[11px] block mt-0.5">
                      {ageInfo.traditionalCategory}
                    </span>
                  </div>

                  <div>
                    <span className="text-muted-foreground text-[11px] block">{t('animal_detail.current_weight')}</span>
                    <strong className="text-foreground text-base tabular-nums flex items-center space-x-1 rtl:space-x-reverse mt-0.5">
                      <Scale className="w-4 h-4 text-primary" />
                      <span>{animal.currentWeight || 0} {t('common.kg')}</span>
                    </strong>
                  </div>

                  <div>
                    <span className="text-muted-foreground text-[11px] block">{t('animal_detail.birth_date_label')}</span>
                    <strong className="text-foreground tabular-nums">
                      {animal.birthDate || t('animal_detail.not_provided')}
                    </strong>
                  </div>

                  <div>
                    <span className="text-muted-foreground text-[11px] block">{t('animal_detail.visual_marker')}</span>
                    <strong className="text-foreground">
                      {animal.visualId || '-'}
                    </strong>
                  </div>
                </div>

                {/* SOUK & PURCHASE DETAILS */}
                <div className="pt-2 border-t border-border/60">
                  {animal.acquisitionType === 'purchased' ? (
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 flex items-start space-x-2 rtl:space-x-reverse">
                      <ShoppingBag className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <span className="font-bold text-amber-700 dark:text-amber-400">
                          {t('animal_detail.purchased_for', {
                            souk: animal.soukName || t('animal_detail.souk'),
                            price: animal.purchasePrice ? `${animal.purchasePrice} ${t('common.currency')}` : t('animal_detail.price_not_specified')
                          })}
                        </span>
                        <div className="text-muted-foreground text-[11px] mt-0.5">
                          {animal.sellerName && `${t('animal_detail.sold_by')} ${animal.sellerName} | `}
                          {animal.purchaseDate && `${t('animal_detail.purchase_date')} ${animal.purchaseDate}`}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-primary/5 border border-primary/20 rounded-xl p-2.5 flex items-center space-x-2 rtl:space-x-reverse">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <span className="font-bold text-foreground text-xs">
                        {t('animal_detail.born_on_farm_production')}
                      </span>
                    </div>
                  )}
                </div>

              </div>

              {/* Right QR Code Column */}
              <div className="flex flex-col items-center justify-center shrink-0 bg-white p-3 rounded-2xl border-2 border-primary/30 shadow-md">
                {qrCodeDataUrl ? (
                  <img
                    src={qrCodeDataUrl}
                    alt={t('animal_detail.qr_alt')}
                    className="w-32 h-32 object-contain"
                  />
                ) : (
                  <div className="w-32 h-32 flex items-center justify-center text-xs text-muted-foreground">
                    {t('animal_detail.qr_generating')}
                  </div>
                )}
                <span className="text-[10px] font-bold text-emerald-950 mt-1 uppercase tracking-wider text-center">
                  {t('animal_detail.qr_scan')}
                </span>
              </div>

            </div>
          </div>

          {/* Morphologie & Conformité Aïd el-Adha */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-accent/40 border border-border rounded-xl p-3">
              <span className="text-[11px] text-muted-foreground block">{t('animal_detail.aid_aptitude')}</span>
              <strong className={`text-xs mt-1 block font-bold ${ageInfo.isReadyForAid ? 'text-emerald-600' : 'text-amber-600'}`}>
                {ageInfo.isReadyForAid ? t('animal_detail.aid_ok') : t('animal_detail.aid_young')}
              </strong>
            </div>

            <div className="bg-accent/40 border border-border rounded-xl p-3">
              <span className="text-[11px] text-muted-foreground block">{t('animal_detail.pure_sardi')}</span>
              <strong className="text-xs text-primary mt-1 block font-bold">
                {t('animal_detail.sardi_features')}
              </strong>
            </div>

            <div className="bg-accent/40 border border-border rounded-xl p-3">
              <span className="text-[11px] text-muted-foreground block">{t('animal_detail.health_status')}</span>
              <strong className="text-xs text-emerald-600 mt-1 block font-bold">
                {t('animal_detail.health_certified')}
              </strong>
            </div>
          </div>

          {/* Filiation Directe (Père & Mère) */}
          <div className="border border-border rounded-2xl p-4 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {t('animal_detail.origins_genealogy')}
            </h4>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 bg-accent/30 rounded-xl border border-border/50">
                <span className="text-[10px] text-muted-foreground uppercase font-semibold block">{t('animal_detail.father_ram')}</span>
                <p className="font-mono font-bold text-foreground mt-0.5">
                  {father ? `${father.tagNumber} ${father.name ? `(${father.name})` : ''}` : t('animal_detail.father_external')}
                </p>
              </div>

              <div className="p-2.5 bg-accent/30 rounded-xl border border-border/50">
                <span className="text-[10px] text-muted-foreground uppercase font-semibold block">{t('animal_detail.mother_ewe')}</span>
                <p className="font-mono font-bold text-foreground mt-0.5">
                  {mother ? `${mother.tagNumber} ${mother.name ? `(${mother.name})` : ''}` : t('animal_detail.mother_foundation')}
                </p>
              </div>
            </div>
          </div>

          {/* Notes éleveur */}
          {animal.notes && (
            <div className="text-xs p-3 bg-muted/40 rounded-xl text-muted-foreground border border-border/40">
              <strong className="text-foreground">{t('animal_detail.observer_notes')}</strong>
              {animal.notes}
            </div>
          )}

          {/* Print Footer Notice */}
          <div className="hidden print:block text-center text-[10px] text-muted-foreground pt-4 border-t border-border">
            {t('animal_detail.official_footer')}
          </div>

        </div>
      </div>
    </div>
  );
};