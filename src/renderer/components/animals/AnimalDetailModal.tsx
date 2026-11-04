import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import QRCode from 'qrcode';
import {
  X,
  Printer,
  Scale,
  Calendar,
  Heart,
  Shield,
  Award,
  Clock,
  ArrowRight,
  User,
  CheckCircle2,
} from 'lucide-react';
import { SheepIcon } from '../ui/SheepIcon';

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
  onRecordWeight,
}) => {
  const { t } = useTranslation();
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  const father = animal.fatherId ? animals.find((a) => a.id === animal.fatherId) : null;
  const mother = animal.motherId ? animals.find((a) => a.id === animal.motherId) : null;

  useEffect(() => {
    generateQr();
  }, [animal]);

  const generateQr = async () => {
    try {
      const info = {
        boucle: animal.tagNumber,
        nom: animal.name || 'Sardi',
        sexe: animal.sex === 'M' ? 'Bélier' : 'Brebis',
        race: animal.breed,
        poids: `${animal.currentWeight} kg`,
        naissance: animal.birthDate,
        elevage: 'Élevage Ovin Sardi El Baraka - Chaouia',
      };
      const url = await QRCode.toDataURL(JSON.stringify(info, null, 2), {
        width: 160,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 print:border-none print:shadow-none">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
              {animal.sex}
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground font-mono">
                {animal.tagNumber}
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Passeport & Fiche d'identification ovine Sardi
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 rtl:space-x-reverse bg-accent hover:bg-accent/80 border border-border px-3 py-1.5 rounded-lg text-xs font-medium text-foreground transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-primary" />
              <span>Imprimer la fiche</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-md text-muted-foreground hover:bg-accent cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          {/* Top Identity Block with QR Code */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 bg-accent/30 border border-border rounded-xl p-4">
            <div className="space-y-2 flex-1">
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <span className="text-lg font-bold text-foreground">
                  {animal.name ? animal.name : 'Mouton Sardi'}
                </span>
                <span className="bg-primary/15 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {animal.breed} Pure
                </span>
                <span className="bg-success/15 text-success text-[10px] font-bold px-2 py-0.5 rounded-full">
                  Actif
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                <div>
                  <span className="text-muted-foreground">Catégorie : </span>
                  <strong className="text-foreground">
                    {animal.sex === 'M' ? 'Bélier reproducteur' : 'Brebis reproductrice'}
                  </strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Repère visuel : </span>
                  <strong className="text-foreground">{animal.visualId || '-'}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Date de naissance : </span>
                  <strong className="text-foreground tabular-nums">{animal.birthDate || 'Ferme'}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Acquisition : </span>
                  <strong className="text-foreground">
                    {animal.acquisitionType === 'born_on_farm' ? 'Né sur la ferme' : 'Acheté'}
                  </strong>
                </div>
              </div>
            </div>

            {/* Offline QR Code Preview */}
            <div className="flex flex-col items-center shrink-0">
              {qrCodeDataUrl ? (
                <img
                  src={qrCodeDataUrl}
                  alt="QR Code Animal"
                  className="w-28 h-28 border border-border rounded-lg bg-white p-1 shadow-xs"
                />
              ) : (
                <div className="w-28 h-28 border border-dashed border-border rounded-lg flex items-center justify-center text-xs text-muted-foreground">
                  QR Code
                </div>
              )}
              <span className="text-[10px] text-muted-foreground mt-1">Boucle QR Officielle</span>
            </div>
          </div>

          {/* Morphologie & Performance */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-card border border-border rounded-xl p-3 text-center shadow-xs">
              <span className="text-[11px] text-muted-foreground block">Poids actuel</span>
              <div className="text-lg font-bold text-foreground tabular-nums mt-1 flex items-center justify-center space-x-1 rtl:space-x-reverse">
                <Scale className="w-4 h-4 text-primary" />
                <span>{animal.currentWeight || 0} kg</span>
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-3 text-center shadow-xs">
              <span className="text-[11px] text-muted-foreground block">Standard de race</span>
              <div className="text-sm font-bold text-success mt-1 flex items-center justify-center space-x-1 rtl:space-x-reverse">
                <Award className="w-4 h-4" />
                <span>100% Conforme</span>
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-3 text-center shadow-xs">
              <span className="text-[11px] text-muted-foreground block">Santé & Traitements</span>
              <div className="text-sm font-bold text-info mt-1 flex items-center justify-center space-x-1 rtl:space-x-reverse">
                <CheckCircle2 className="w-4 h-4" />
                <span>À jour</span>
              </div>
            </div>
          </div>

          {/* Ascendance directe (Père / Mère) */}
          <div className="border border-border rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Filiation directe (Généalogie G1)
            </h4>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-accent/40 rounded-lg">
                <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                  Père (Bélier Fahl)
                </span>
                <p className="font-mono font-bold text-foreground mt-0.5">
                  {father ? `${father.tagNumber} ${father.name ? `(${father.name})` : ''}` : 'Lignée Sardi externe'}
                </p>
              </div>

              <div className="p-3 bg-accent/40 rounded-lg">
                <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                  Mère (Brebis)
                </span>
                <p className="font-mono font-bold text-foreground mt-0.5">
                  {mother ? `${mother.tagNumber} ${mother.name ? `(${mother.name})` : ''}` : 'Brebis fondatrice'}
                </p>
              </div>
            </div>
          </div>

          {/* Notes */}
          {animal.notes && (
            <div className="text-xs p-3 bg-muted/40 rounded-lg text-muted-foreground">
              <span className="font-semibold text-foreground">Remarques éleveur : </span>
              {animal.notes}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
