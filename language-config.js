/* Shared offline locale registry. Enable a locale only after its UI and content
 * have been reviewed for the applicable module(s). No network requests.
 * New content: translations: { localeId: {title, ...} }; legacy bn is supported.
 * UI messages may use English source strings or stable template keys. */
(() => {
  'use strict';
  const locales = {
    en: {id:'en', label:'English', nativeLabel:'English', enabled:true, playUiReady:true, numberLocale:'en-IN', messages:{}},
    bn: {id:'bn', label:'Bengali', nativeLabel:'বাংলা', enabled:true, playUiReady:true, numberLocale:'bn-IN', messages:{
      'fallback.badge':'ইংরেজি',
      'fallback.title':'বাংলা অনুবাদ এখনও প্রস্তুত নয়',
      'fallback.aria':'বাংলা অনুবাদ এখনও প্রস্তুত নয়; ইংরেজি পাঠ',
      'education.question':'প্রশ্ন {number}',
      'education.subjectCount':'{count}টি বিষয়গুচ্ছ',
      'education.counts':'{lessons}টি প্রারম্ভিক পাঠ · {subjects}টি বিষয়গুচ্ছ',
      'education.fallback.note':'অনুবাদ এখনও না থাকলে ইংরেজি পাঠ দেখানো হবে।'
    }},
    hi: {id:'hi', label:'Hindi', nativeLabel:'हिन्दी', enabled:false, numberLocale:'hi-IN', messages:{}},
    mr: {id:'mr', label:'Marathi', nativeLabel:'मराठी', enabled:false, numberLocale:'mr-IN', messages:{}}
  };
  const normalize = value => {
    if (typeof value !== 'string') return '';
    const id = value.trim().replace(/_/g,'-').toLowerCase();
    return Object.hasOwn(locales,id) ? id : '';
  };
  const list = module => Object.values(locales).filter(d => d.enabled && (!d.modules || d.modules.includes(module)));
  const choose = (preference,module) => {
    const id = normalize(preference);
    return list(module).some(d=>d.id===id) ? id : 'en';
  };
  const translation = (record,locale) => {
    const id = normalize(locale);
    if (!record || !id) return undefined;
    if (id==='en') return record;
    return record.translations?.[id] ?? (id==='bn'?record.bn:undefined);
  };
  // Localized scalar/array values (e.g. game labels) may be direct locale
  // maps or use the preferred translations namespace. Keep English fallback.
  const value = (record,locale) => {
    const id=normalize(locale);
    return record?.translations?.[id] ?? record?.[id] ?? record?.en;
  };
  const label = locale => locales[normalize(locale)]?.nativeLabel ?? locales.en.nativeLabel;
  const ui = (locale,key,fallback=key) => locales[normalize(locale)]?.messages?.[key] ?? locales.en.messages?.[key] ?? fallback;
  const format = (locale,key,fallback,values={}) => String(ui(locale,key,fallback)).replace(/\{(\w+)\}/g,(m,k)=>Object.hasOwn(values,k)?String(values[k]):m);
  window.SiteLanguages = {locales,list,normalize,choose,translation,value,label,ui,format};
})();
