import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const LANG_KEY = 'sm_lang';

const strings = {
  en: {
    nav: {
      '/': 'Home',
      '/about': 'About',
      '/services': 'Services',
      '/packages': 'Packages',
      '/calculator': 'Calculator',
      '/process': 'Process',
      '/gallery': 'Gallery',
      '/contact': 'Contact',
    },
    callPrefix: 'Call',
    heroEyebrowSuffix: 'Residential & Commercial',
    heroTitle: (area) => `Residential & commercial construction in ${area}.`,
    heroBody: (name) =>
      `${name} handles architectural design, Vasthu planning and turnkey construction under one point of responsibility. Clear rates start at`,
    estimateCta: 'Estimate home cost',
    dragHint: 'Drag to rotate 360° · Scroll to zoom',
    printEstimate: 'Print / Save PDF estimate',
    whatsappQuote: 'Request written quote on WhatsApp',
    wakingServer: 'Connecting to server — this can take a few seconds on first load…',
  },
  ta: {
    nav: {
      '/': 'முகப்பு',
      '/about': 'எங்களைப் பற்றி',
      '/services': 'சேவைகள்',
      '/packages': 'தொகுப்புகள்',
      '/calculator': 'செலவு கணிப்பான்',
      '/process': 'செயல்முறை',
      '/gallery': 'படத்தொகுப்பு',
      '/contact': 'தொடர்பு',
    },
    callPrefix: 'அழைக்க',
    heroEyebrowSuffix: 'குடியிருப்பு & வணிக கட்டிடங்கள்',
    heroTitle: (area) => `${area} பகுதியில் குடியிருப்பு மற்றும் வணிக கட்டிட கட்டுமானம்.`,
    heroBody: (name) =>
      `${name} கட்டிட வடிவமைப்பு, வாஸ்து திட்டமிடல் மற்றும் முழுமையான கட்டுமானப் பணிகளை ஒரே பொறுப்பில் செய்து தருகிறது. தெளிவான விலை ஆரம்பம்`,
    estimateCta: 'வீட்டு செலவு கணிக்க',
    dragHint: '360° சுற்றிப் பார்க்க இழுக்கவும் · பெரிதாக்க ஸ்க்ரோல் செய்யவும்',
    printEstimate: 'மதிப்பீட்டை PDF / அச்சிட',
    whatsappQuote: 'WhatsApp-இல் எழுத்துப்பூர்வ விலை கேட்க',
    wakingServer: 'சர்வருடன் இணைகிறது — முதல் முறை சில வினாடிகள் ஆகலாம்…',
  },
};

const LangContext = createContext({
  lang: 'en',
  t: strings.en,
  toggleLang: () => {},
});

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = window.localStorage.getItem(LANG_KEY);
      return saved === 'ta' ? 'ta' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'ta' : 'en'));
  }, []);

  const value = useMemo(
    () => ({ lang, t: strings[lang] || strings.en, toggleLang }),
    [lang, toggleLang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}
