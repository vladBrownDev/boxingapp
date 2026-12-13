import { Locale } from '../translations';
import { guideDe } from './de';
import { guideEn } from './en';
import { guideEs } from './es';
import { guideFr } from './fr';
import { guideRu } from './ru';
import { GuideContent } from './types';

export type { GuideContent, GuideExerciseId, PunchGuide } from './types';

const GUIDES: Record<Locale, GuideContent> = {
  en: guideEn,
  es: guideEs,
  fr: guideFr,
  de: guideDe,
  ru: guideRu,
};

/** The technique guide's long-form content in the given language. */
export function getGuide(locale: Locale): GuideContent {
  return GUIDES[locale];
}
