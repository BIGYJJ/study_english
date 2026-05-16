window.i18n = (function() {
  const messages = { zh: {}, en: {} };

  async function load(lang) {
    try {
      const resp = await fetch(`/app/messages.${lang}.json`);
      messages[lang] = await resp.json();
    } catch(e) {
      console.warn('i18n: failed to load', lang);
    }
  }

  function t(key, fallback) {
    const lang = document.documentElement.lang || 'zh';
    const keys = key.split('.');
    let val = messages[lang];
    for (const k of keys) {
      if (!val || val[k] === undefined) return fallback || key;
      val = val[k];
    }
    return val || fallback || key;
  }

  return { load, t };
})();
