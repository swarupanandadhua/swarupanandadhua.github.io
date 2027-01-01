/* Literary annotation languages are distinct from interface languages. A UI
 * locale switch must never change the original text or automatically enable
 * unreviewed translations. Readers define their own explicit fallback policy. */
(() => {
  'use strict';
  const labels = Object.freeze({
    bn: 'বাংলা অর্থ',
    hi: 'हिन्दी अर्थ',
    mr: 'मराठी अर्थ',
    en: 'English meaning'
  });
  const policies = Object.freeze({
    classical: Object.freeze(['bn', 'hi']),
    bengaliOnly: Object.freeze(['bn'])
  });
  const pick = (meanings, order = policies.classical) => {
    if (!meanings || typeof meanings !== 'object' || !Array.isArray(order)) return null;
    for (const locale of order) {
      if (typeof locale !== 'string' || !Object.hasOwn(labels, locale) || !Object.hasOwn(meanings, locale)) continue;
      const text = meanings[locale];
      // A blank translation is absent, not a replacement for an original or fallback.
      if (typeof text === 'string' && text.trim()) return {locale, text, label: labels[locale]};
    }
    return null;
  };
  window.AksharaReadingLanguages = Object.freeze({labels, policies, pick});
})();
