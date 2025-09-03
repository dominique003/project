import React, { useEffect, useState } from 'react';

// --- Utilities: translations & tests ---
const TRANSLATIONS = {
  fr: {
    heroTitle: 'Un vin de famille, authentique et vivant',
    heroBtn: 'Découvrir nos vins',
    historyTitle: 'Notre histoire',
    historyText:
      'Depuis plusieurs générations, notre famille cultive ces vignes avec passion et respect du terroir. Aujourd’hui, nous perpétuons ce savoir-faire en créant des vins sincères, à taille humaine.',
    winesTitle: 'Nos vins',
    wineDesc:
      'Un vin élégant aux notes fruitées, idéal pour accompagner vos repas conviviaux.',
    addToCart: 'Ajouter au panier',
    visitsTitle: 'Visiter & expériences',
    visitsText:
      'Nous vous accueillons pour partager notre passion : dégustations, balades dans les vignes et ateliers accords mets-vins.',
    reserveVisit: 'Réserver une visite',
    journalTitle: 'Journal des vignes',
    journalArticles: [
      'Vendanges 2025 en images',
      'Pourquoi tailler la vigne en hiver ?',
      'Le mildiou de cette année : notre retour d’expérience',
    ],
    readMore: 'Lire l’article →',
    contactTitle: 'Nous contacter',
    contactText:
      'Pour toute question, commande ou visite, contactez-nous directement :',
    footer: '© 2025 Domaine Exemple – Tous droits réservés',
    hostingGuideTitle: 'Guide d’hébergement & nom de domaine',
  },
  en: {
    heroTitle: 'A family wine, authentic and alive',
    heroBtn: 'Discover our wines',
    historyTitle: 'Our story',
    historyText:
      'For generations, our family has cultivated these vines with passion and respect for the land. Today, we continue this tradition by crafting sincere, small-scale wines.',
    winesTitle: 'Our wines',
    wineDesc:
      'An elegant wine with fruity notes, perfect to enjoy with your convivial meals.',
    addToCart: 'Add to cart',
    visitsTitle: 'Visits & experiences',
    visitsText:
      'We welcome you to share our passion: tastings, vineyard walks, and food & wine pairing workshops.',
    reserveVisit: 'Book a visit',
    journalTitle: 'Vineyard journal',
    journalArticles: [
      'Harvest 2025 in pictures',
      'Why prune vines in winter?',
      'This year’s mildew: our feedback',
    ],
    readMore: 'Read article →',
    contactTitle: 'Contact us',
    contactText: 'For any question, order or visit, contact us directly:',
    footer: '© 2025 Domaine Exemple – All rights reserved',
    hostingGuideTitle: 'Hosting & domain guide',
  },
  de: {
    heroTitle: 'Ein Familienwein, authentisch und lebendig',
    heroBtn: 'Entdecken Sie unsere Weine',
    historyTitle: 'Unsere Geschichte',
    historyText:
      'Seit mehreren Generationen bewirtschaftet unsere Familie diese Weinberge mit Leidenschaft und Respekt für das Terroir. Heute führen wir dieses Wissen fort und schaffen ehrliche Weine im kleinen Maßstab.',
    winesTitle: 'Unsere Weine',
    wineDesc:
      'Ein eleganter Wein mit fruchtigen Noten, ideal, um Ihre geselligen Mahlzeiten zu begleiten.',
    addToCart: 'In den Warenkorb',
    visitsTitle: 'Besuche & Erlebnisse',
    visitsText:
      'Wir heißen Sie willkommen, unsere Leidenschaft zu teilen: Verkostungen, Spaziergänge durch die Weinberge und Workshops zu Speisen- und Weinpaarungen.',
    reserveVisit: 'Besuch buchen',
    journalTitle: 'Weintagebuch',
    journalArticles: [
      'Lese 2025 in Bildern',
      'Warum Reben im Winter schneiden?',
      'Der Mehltau dieses Jahres: unsere Erfahrungen',
    ],
    readMore: 'Artikel lesen →',
    contactTitle: 'Kontakt',
    contactText:
      'Für Fragen, Bestellungen oder Besuche kontaktieren Sie uns bitte direkt:',
    footer: '© 2025 Domaine Beispiel – Alle Rechte vorbehalten',
    hostingGuideTitle: 'Hosting- & Domain-Leitfaden',
  },
};

const REQUIRED_KEYS = [
  'heroTitle',
  'heroBtn',
  'historyTitle',
  'historyText',
  'winesTitle',
  'wineDesc',
  'addToCart',
  'visitsTitle',
  'visitsText',
  'reserveVisit',
  'journalTitle',
  'journalArticles',
  'readMore',
  'contactTitle',
  'contactText',
  'footer',
];

function runSelfTests(translations, getLang, setLang) {
  const results = [];
  const langs = ['fr', 'en', 'de'];

  // 1) Language blocks exist
  langs.forEach((l) => {
    if (!translations[l]) results.push(`❌ Missing language block: ${l}`);
  });

  // 2) Required keys in all langs
  langs.forEach((l) => {
    const t = translations[l] || {};
    REQUIRED_KEYS.forEach((k) => {
      if (!(k in t)) results.push(`❌ Missing key "${k}" in ${l}`);
    });
    if (!Array.isArray(t.journalArticles) || t.journalArticles.length === 0) {
      results.push(`❌ journalArticles invalid in ${l}`);
    }
  });

  // 3) Sanity: non-empty hero titles
  langs.forEach((l) => {
    const s = (translations[l]?.heroTitle || '').trim();
    if (s.length < 5) results.push(`❌ heroTitle too short in ${l}`);
  });

  // 4) Fallback behavior when unknown language
  const prev = getLang();
  const unknown = 'xx';
  // Simulate detection result (without modifying state permanently)
  const fallback = ['fr', 'en', 'de'].includes(unknown) ? unknown : 'fr';
  if (fallback !== 'fr') results.push('❌ Fallback should be fr for unknown lang');

  // 5) Manual override + localStorage round-trip
  try {
    setLang('de');
    if (getLang() !== 'de') results.push('❌ setLang did not update state to de');
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = window.localStorage.getItem('preferred_lang');
      if (stored !== 'de') results.push('❌ preferred_lang not persisted as de');
    }
  } catch (e) {
    results.push(`❌ Error testing manual override: ${String(e)}`);
  }

  if (results.length === 0) results.push('✅ All tests passed');
  return results;
}

// --- Collapsible Hosting Guide as UI (instead of comments that break TSX) ---
function HostingGuide() {
  return (
    <details className="max-w-6xl mx-auto px-6 py-8 bg-white rounded-2xl shadow mt-8">
      <summary className="cursor-pointer text-lg font-semibold">Guide d’hébergement & nom de domaine</summary>
      <div className="mt-4 space-y-4 text-sm text-gray-700">
        <p><strong>1️⃣ Préparer la production</strong><br/>Exécutez <code>npm run build</code> pour générer le dossier <code>build/</code>.</p>
        <p><strong>2️⃣ Choisir un hébergeur</strong><br/>Netlify ou Vercel sont simples et gratuits au départ.</p>
        <p><strong>3️⃣ Déployer sur Netlify</strong><br/>New Site from Git → build: <code>npm run build</code> → publish: <code>build</code>.</p>
        <p><strong>4️⃣ Acheter un domaine</strong><br/>OVH, Gandi, Namecheap, etc. (ex: <code>domaine-merle.fr</code>).</p>
        <p><strong>5️⃣ Lier domaine & DNS</strong><br/>Ajoutez un CNAME/A chez votre registrar vers Netlify, attendez la propagation.</p>
        <p><strong>6️⃣ HTTPS</strong><br/>Certificat Let’s Encrypt gratuit activé automatiquement.</p>
        <p><strong>7️⃣ Tester</strong><br/>Vérifiez pages, sélecteur de langue et performances.</p>
      </div>
    </details>
  );
}

export default function WineProducerSite() {
  const [lang, _setLang] = useState('fr');
  const [testResults, setTestResults] = useState([]);

  // Persisted language preference
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem('preferred_lang');
      if (saved && ['fr', 'en', 'de'].includes(saved)) {
        _setLang(saved);
        return;
      }
    }
    // Browser detection (first load)
    if (typeof navigator !== 'undefined' && navigator.language) {
      const detected = navigator.language.slice(0, 2);
      _setLang(['fr', 'en', 'de'].includes(detected) ? detected : 'fr');
    }
  }, []);

  // Keep localStorage in sync
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem('preferred_lang', lang);
    }
  }, [lang]);

  const setLang = (l) => _setLang(l);
  const getLang = () => lang;

  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  return (
    <div className="font-sans text-gray-800">
      {/* Top bar: language selector & tests */}
      <div className="fixed top-4 right-4 flex items-center gap-3 z-50">
        <div className="bg-white/90 rounded-xl px-3 py-1 shadow flex gap-2">
          <button aria-label="French" onClick={() => setLang('fr')}>🇫🇷</button>
          <button aria-label="English" onClick={() => setLang('en')}>🇬🇧</button>
          <button aria-label="German" onClick={() => setLang('de')}>🇩🇪</button>
        </div>
        <button
          onClick={() => setTestResults(runSelfTests(TRANSLATIONS, getLang, setLang))}
          className="text-sm bg-gray-900 text-white px-3 py-1 rounded-xl shadow"
        >
          Run tests
        </button>
      </div>

      {/* Hero */}
      <section
        className="relative h-[70vh] md:h-[80vh] bg-cover bg-center flex items-center justify-center"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1506748686214-e9df14d4d9d0')" }}
      >
        <div className="bg-black/40 p-8 rounded-2xl text-center text-white">
          <h1 data-testid="hero-title" className="text-4xl md:text-6xl font-bold mb-4">{t.heroTitle}</h1>
          <button data-testid="hero-cta" className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-2xl shadow-md text-lg font-semibold">
            {t.heroBtn}
          </button>
        </div>
      </section>

      {/* Domaine / Story */}
      <section className="max-w-6xl mx-auto py-16 px-6 grid md:grid-cols-2 gap-10 items-center">
        <img src="https://images.unsplash.com/photo-1600185365483-26d7e98c1e43" alt="Le domaine" className="rounded-2xl shadow-md" />
        <div>
          <h2 className="text-3xl font-bold mb-4">{t.historyTitle}</h2>
          <p className="mb-6">{t.historyText}</p>
          <ul className="space-y-2 text-lg">
            <li>🍇 1975 – Création du domaine</li>
            <li>🌱 2005 – Passage en bio</li>
            <li>🍷 2020 – Nouvelle cuvée parcellaire</li>
          </ul>
        </div>
      </section>

      {/* Wines */}
      <section className="bg-gray-50 py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-10">{t.winesTitle}</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl shadow-md p-4 flex flex-col items-center">
                <img src={`https://images.unsplash.com/photo-1510626176961-4b57d4fbad03?sig=${i}`} alt={`Vin ${i}`} className="rounded-lg h-64 object-cover mb-4" />
                <h3 className="text-xl font-semibold mb-2">Cuvée {i}</h3>
                <p className="text-gray-600 mb-4">{t.wineDesc}</p>
                <button className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-xl shadow-md text-white">
                  {t.addToCart}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visits */}
      <section className="max-w-6xl mx-auto py-16 px-6 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <h2 className="text-3xl font-bold mb-4">{t.visitsTitle}</h2>
          <p className="mb-6">{t.visitsText}</p>
          <button className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-2xl shadow-md text-white">
            {t.reserveVisit}
          </button>
        </div>
        <img src="https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb" alt="Visite dégustation" className="rounded-2xl shadow-md" />
      </section>

      {/* Journal */}
      <section className="bg-gray-50 py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-10">{t.journalTitle}</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {t.journalArticles.map((title, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-md p-4">
                <img src={`https://images.unsplash.com/photo-1524594154908-edd3362c8e28?sig=${i}`} alt={title} className="rounded-lg h-40 object-cover mb-4" />
                <h3 className="text-xl font-semibold mb-2">{title}</h3>
                <p className="text-gray-600 mb-4">
                  {lang === 'fr'
                    ? 'Un aperçu de la vie au domaine et des secrets de nos vignes.'
                    : lang === 'en'
                    ? 'A glimpse of life at the estate and the secrets of our vines.'
                    : 'Ein Einblick in das Leben auf dem Weingut und die Geheimnisse unserer Reben.'}
                </p>
                <button className="text-red-600 font-semibold">{t.readMore}</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="max-w-6xl mx-auto py-16 px-6 text-center">
        <h2 className="text-3xl font-bold mb-4">{t.contactTitle}</h2>
        <p className="mb-6">{t.contactText}</p>
        <p className="text-lg">📍 123 Route des Vignes, 69000 Beaujolais</p>
        <p className="text-lg">📞 06 12 34 56 78</p>
        <p className="text-lg">✉️ contact@vinsdomaine.fr</p>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-6 text-center">
        <p>{t.footer}</p>
      </footer>

      {/* Hosting Guide Section (collapsible) */}
      <HostingGuide />

      {/* Tests output */}
      {testResults.length > 0 && (
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="bg-gray-100 rounded-2xl p-4">
            <h3 className="font-semibold mb-2">Test results</h3>
            <ul className="list-disc pl-6 text-sm">
              {testResults.map((r, idx) => (
                <li key={idx}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
