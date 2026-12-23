import { useEffect, useState } from 'react';

/*
 * The office reads the dashboard through Chrome's "Translate to Spanish", which gets some of our words
 * wrong: "Quotes" becomes "Citas" (appointments) and "Visit reports" becomes "Visitar informes". When
 * the page is being translated to Spanish, these terms are shown in correct Spanish and marked
 * translate="no" so Chrome leaves them alone (client document, 22 December 2026, item 2).
 */
const SPANISH: Record<string, string> = {
  Quotes: 'Presupuestos',
  'New quote': 'Nuevo presupuesto',
  'No quotes in this state.': 'No hay presupuestos en este estado.',
  'Quotes for plans, repairs and other services': 'Presupuestos de planes, reparaciones y otros servicios',
  'Visit reports': 'Informes de visita',
};

const translatedTo = () => {
  const html = document.documentElement;
  // Chrome adds "translated-ltr" to <html> and sets lang to the target language while translating.
  return /\btranslated-(ltr|rtl)\b/.test(html.className) ? html.lang || '' : '';
};

export function useTranslatedTo() {
  const [lang, setLang] = useState(translatedTo);
  useEffect(() => {
    const observer = new MutationObserver(() => setLang(translatedTo()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'lang'] });
    return () => observer.disconnect();
  }, []);
  return lang;
}

/** Text that Chrome would mistranslate; shown in correct Spanish while the page is translated. */
export function Term({ children }: { children: string }) {
  const lang = useTranslatedTo();
  const spanish = lang.toLowerCase().startsWith('es') ? SPANISH[children] : undefined;
  // Always an element, keyed by language: Chrome swaps translated text nodes for <font> wrappers, so
  // React must replace the whole <span> (which Chrome leaves in place) and never a bare text node,
  // or removeChild throws and the page crashes.
  return spanish ? (
    <span key="es" translate="no">
      {spanish}
    </span>
  ) : (
    <span key="en">{children}</span>
  );
}
