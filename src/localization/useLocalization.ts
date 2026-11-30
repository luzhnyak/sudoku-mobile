import { useSessionStore } from '../store/sessionStore';
import { getTranslations } from './index';

export function useLocalization() {
  const language = useSessionStore((state) => state.settings.language);
  return { language, t: getTranslations(language) };
}
