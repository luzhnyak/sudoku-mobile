import { en } from './en';
import { uk } from './uk';
import type { Language, Translations } from './types';

export function getTranslations(language: Language): Translations {
  return language === 'en' ? en : uk;
}
