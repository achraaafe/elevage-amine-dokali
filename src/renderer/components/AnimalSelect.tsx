import React from 'react';
import { useTranslation } from 'react-i18next';
import { useAnimalsStore } from '../store/useAnimalsStore';

interface AnimalSelectProps {
  value: string;
  onChange: (value: string) => void;
  sexFilter?: 'M' | 'F' | undefined;
  statusFilter?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  onNavigateToAnimals?: () => void;
}

export const AnimalSelect: React.FC<AnimalSelectProps> = ({
  value,
  onChange,
  sexFilter,
  statusFilter = 'active',
  placeholder,
  className = '',
  disabled = false,
  onNavigateToAnimals,
}) => {
  const { t } = useTranslation();
  const { animals, loading } = useAnimalsStore();

  const effectivePlaceholder = placeholder || t('animal_select.choose_animal');

  // Filter animals based on props
  const filteredAnimals = animals.filter((animal) => {
    if (sexFilter && animal.sex !== sexFilter) return false;
    if (statusFilter && animal.status !== statusFilter) return false;
    return true;
  });

  // Display text for an animal
  const getAnimalDisplay = (animal: any) => {
    const tag = animal.tagNumber || animal.tag_number || '';
    const name = animal.name ? `(${animal.name})` : '';
    const sex = animal.sex === 'M' ? '♂' : '♀';
    const breed = animal.breed || '';
    const weight = animal.currentWeight || animal.current_weight ? `${animal.currentWeight || animal.current_weight}${t('common.kg')}` : '';
    
    // Fallback to name if tag is empty
    const displayTag = tag || animal.name || t('animal_select.no_tag');
    
    return `${displayTag} ${name} ${sex} ${breed} ${weight ? `- ${weight}` : ''}`.trim();
  };

  if (loading) {
    return (
      <select
        disabled
        className={`w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary ${className}`}
      >
        <option>{t('animal_select.loading')}</option>
      </select>
    );
  }

  if (filteredAnimals.length === 0) {
    return (
      <div className="space-y-2">
        <select
          disabled
          className={`w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary ${className}`}
        >
          <option>{t('animal_select.no_animals')}</option>
        </select>
        {onNavigateToAnimals && (
          <button
            onClick={onNavigateToAnimals}
            className="text-xs text-primary hover:underline"
          >
            {t('animal_select.register_first')}
          </button>
        )}
      </div>
    );
  }

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={`w-full bg-accent/40 border border-border rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary ${className}`}
    >
      <option value="">{effectivePlaceholder}</option>
      {filteredAnimals.map((animal) => (
        <option key={animal.id} value={animal.id}>
          {getAnimalDisplay(animal)}
        </option>
      ))}
    </select>
  );
};