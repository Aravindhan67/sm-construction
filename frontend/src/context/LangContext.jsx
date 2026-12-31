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
    dragRotateHint: 'Drag to rotate',
    scrollToBuild: 'Scroll to build',
    startingFrom: 'Starting at',
    heroStages: [
      {
        id: 'foundation',
        word: 'FOUNDATION',
        label: 'Foundation',
        caption: 'Strong base, Vasthu-planned layout.',
      },
      {
        id: 'structure',
        word: 'STRUCTURE',
        label: 'Structure',
        caption: 'RCC frame built to last generations.',
      },
      {
        id: 'elevation',
        word: 'ELEVATION',
        label: 'Elevation',
        caption: 'Premium front design for your street.',
      },
      {
        id: 'handover',
        word: 'YOUR HOME',
        label: 'Your Home',
        caption: 'From plot to keys — one team, one promise.',
      },
    ],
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
    dragRotateHint: 'சுற்ற இழுக்கவும்',
    scrollToBuild: 'கட்டிடத்தைப் பார்க்க ஸ்க்ரோல் செய்க',
    startingFrom: 'ஆரம்ப விலை',
    heroStages: [
      {
        id: 'foundation',
        word: 'அடித்தளம்',
        label: 'அடித்தளம்',
        caption: 'வலுவான அடித்தளம், வாஸ்து முறைத் திட்டமிடல்.',
      },
      {
        id: 'structure',
        word: 'கட்டமைப்பு',
        label: 'கட்டமைப்பு',
        caption: 'தலைமுறைகள் தாங்கும் RCC கான்கிரீட் கட்டமைப்பு.',
      },
      {
        id: 'elevation',
        word: 'முகப்பு',
        label: 'முகப்பு',
        caption: 'உங்கள் தெருவிற்கே அழகு சேர்க்கும் முகப்பு வடிவமைப்பு.',
      },
      {
        id: 'handover',
        word: 'உங்கள் இல்லம்',
        label: 'உங்கள் இல்லம்',
        caption: 'மனையிலிருந்து சாவி வரை — ஒரே குழு, ஒரே வாக்குறுதி.',
      },
    ],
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
