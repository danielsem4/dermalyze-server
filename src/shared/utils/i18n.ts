type Language = 'en' | 'es' | 'ru';

interface TranslationMap {
  [key: string]: Record<Language, string>;
}

const translations: TranslationMap = {
  'scan.limit.anonymous': {
    en: 'Free scan limit reached. Create an account for more scans.',
    es: 'Límite de escaneos gratuitos alcanzado. Crea una cuenta para más escaneos.',
    ru: 'Лимит бесплатных сканирований достигнут. Создайте аккаунт для большего количества.',
  },
  'scan.limit.free': {
    en: 'Monthly scan limit reached. Upgrade to Premium for unlimited scans.',
    es: 'Límite mensual de escaneos alcanzado. Actualiza a Premium para escaneos ilimitados.',
    ru: 'Месячный лимит сканирований достигнут. Обновитесь до Premium для безлимитных сканирований.',
  },
  'scan.success': {
    en: 'Scan completed successfully',
    es: 'Escaneo completado exitosamente',
    ru: 'Сканирование завершено успешно',
  },
  'ingredient.not_found': {
    en: 'Ingredient not found in our database. AI analysis provided.',
    es: 'Ingrediente no encontrado en nuestra base de datos. Análisis de IA proporcionado.',
    ru: 'Ингредиент не найден в нашей базе данных. Предоставлен анализ ИИ.',
  },
  'auth.email_sent': {
    en: 'Verification code sent to your email',
    es: 'Código de verificación enviado a tu correo electrónico',
    ru: 'Код подтверждения отправлен на вашу электронную почту',
  },
};

export function t(key: string, language: string = 'en'): string {
  const lang = (language as Language) || 'en';
  return translations[key]?.[lang] || translations[key]?.en || key;
}

export function getIngredientDescription(
  ingredient: { descriptionEn: string; descriptionEs: string; descriptionRu: string },
  language: string,
): string {
  switch (language) {
    case 'es':
      return ingredient.descriptionEs || ingredient.descriptionEn;
    case 'ru':
      return ingredient.descriptionRu || ingredient.descriptionEn;
    default:
      return ingredient.descriptionEn;
  }
}
