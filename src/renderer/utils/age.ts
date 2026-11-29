/**
 * Utility to calculate exact age and traditional Moroccan dentition category
 * (Kessaba terminology: Khranf, 3allouch, Jda3, Thni, Rba3, Sdas, Jame3)
 */

export interface SheepAgeInfo {
  formattedAge: string;
  traditionalCategory: string;
  categoryArabic: string;
  isReadyForAid: boolean;
  totalMonths: number;
}

export function calculateSheepAge(birthDateStr?: string | null): SheepAgeInfo {
  if (!birthDateStr) {
    return {
      formattedAge: 'Âge non spécifié',
      traditionalCategory: 'Standard Sardi',
      categoryArabic: 'سردي',
      isReadyForAid: false,
      totalMonths: 0,
    };
  }

  const birth = new Date(birthDateStr);
  const now = new Date();

  if (isNaN(birth.getTime())) {
    return {
      formattedAge: 'Date invalide',
      traditionalCategory: 'Standard',
      categoryArabic: 'سردي',
      isReadyForAid: false,
      totalMonths: 0,
    };
  }

  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  let days = now.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalMonths = years * 12 + months;

  // Formatted string
  let formattedAge = '';
  if (years > 0) {
    formattedAge = `${years} an${years > 1 ? 's' : ''}`;
    if (months > 0) formattedAge += ` et ${months} mois`;
  } else if (months > 0) {
    formattedAge = `${months} mois`;
    if (days > 0 && months < 3) formattedAge += ` et ${days} j`;
  } else {
    formattedAge = `${days} jour${days > 1 ? 's' : ''}`;
  }

  // Traditional Moroccan Kessab Dentition Classification
  let traditionalCategory = '';
  let categoryArabic = '';
  let isReadyForAid = false;

  if (totalMonths < 6) {
    traditionalCategory = 'Khranf (Agneau de lait)';
    categoryArabic = 'خرنف (رضيع)';
    isReadyForAid = false;
  } else if (totalMonths < 12) {
    traditionalCategory = '3allouch (Agneau de croissance)';
    categoryArabic = 'علوش (فطيم)';
    isReadyForAid = false;
  } else if (totalMonths < 18) {
    traditionalCategory = 'Jda3 (Prêt pour Aïd el-Adha)';
    categoryArabic = 'جدع (صالح للأضحية)';
    isReadyForAid = true;
  } else if (totalMonths < 24) {
    traditionalCategory = 'Thni (2 dents d’adulte)';
    categoryArabic = 'ثني (سنتان بالغ)';
    isReadyForAid = true;
  } else if (totalMonths < 36) {
    traditionalCategory = 'Rba3 (4 dents)';
    categoryArabic = 'رباع (بالغ قوي)';
    isReadyForAid = true;
  } else if (totalMonths < 48) {
    traditionalCategory = 'Sdas (6 dents)';
    categoryArabic = 'سداس (فحل مكتمل)';
    isReadyForAid = true;
  } else {
    traditionalCategory = 'Jame3 (Adulte complet)';
    categoryArabic = 'جامع (مكتمل السن)';
    isReadyForAid = true;
  }

  return {
    formattedAge,
    traditionalCategory,
    categoryArabic,
    isReadyForAid,
    totalMonths,
  };
}
