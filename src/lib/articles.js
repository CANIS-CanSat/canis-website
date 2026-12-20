// Articles about the team on other websites, newest first. The headline is
// the article's own; the summary is translated (common.article<Key>).
// `lang` is the article's language; an article with a version in English
// (`en`) links to that for English and German readers. They are shown newest
// first; `sortDate` places an article whose day is unknown (`date` is only
// the month).
const IMG = '/assets/images/Articles/';

export const articles = [
  {
    key: 'Radnoti2026',
    source: 'Radnóti Gimnázium',
    date: '2026-03-12',
    lang: 'hu',
    title: 'Égig érő teljesítmény',
    href: 'https://radnoti-szeged.edu.hu/2026/03/12/egig-ero-teljesitmeny/',
    image: IMG + 'radnoti-2026-03.jpg',
  },
  {
    key: 'RadnotiAurora',
    source: 'Radnóti Gimnázium',
    date: '2025-06-18',
    lang: 'hu',
    title: 'A CanSat műholdépítő versenyen',
    href: 'https://radnoti-szeged.edu.hu/2025/06/18/a-cansat-muholdepito-versenyen/',
    image: IMG + 'radnoti-2025-06.jpg',
  },
  {
    key: 'Szeged365',
    source: 'Szeged365',
    date: '2025-04-15',
    lang: 'hu',
    title:
      'Igazán büszkék lehetünk: fantasztikus eredménnyel zárták a szegedi Radnótis és a zentai Bolyais diákok az idei CanSat műholdépítő versenyt',
    href: 'https://szeged365.hu/2025/04/15/igazan-buszkek-lehetunk-fantasztikus-eredmennyel-zartak-a-szegedi-radnotis-es-a-zentai-bolyais-diakok-az-idei-cansat-muholdepito-versenyt-az-szte-oktatoi-segitettek-gyozelemre-a-csapatokat/',
    image: IMG + 'szeged365-2025-04.jpg',
  },
  {
    key: 'Szte',
    source: 'Szegedi Tudományegyetem',
    date: '2025-04-14',
    lang: 'hu',
    title:
      'SZTE-s siker a CanSat versenyen: egyetemünk oktatói segítették győzelemre a zentai és szegedi csapatokat',
    href: 'https://u-szeged.hu/sztehirek/2025-aprilis/szte-siker-cansat-versenyenegyetemunk-oktatoi-segitettek-gyozelemre-a-zentai-es-szegedi-csapatokat',
    en: {
      source: 'University of Szeged',
      date: '2025-04-22',
      title:
        'Success at CanSat Competition: SZTE Instructors Help Teams from Senta and Szeged to Victory',
      href: 'https://u-szeged.hu/news-and-events/2025/success-at-cansat',
    },
    image: IMG + 'szte-2025-04.jpg',
  },
  {
    key: 'Delmagyar',
    source: 'Délmagyar',
    date: '2025-04',
    sortDate: '2025-04-05', // reports on the final of 4 and 5 April
    lang: 'hu',
    title: 'CanSat Szegedről: különdíjat ért a radnótisok építménye',
    href: 'https://www.delmagyar.hu/helyi-kozelet/2025/04/cansat-radnoti-szegedi-szte',
    image: IMG + 'delmagyar-2025-04.jpg',
  },
  {
    key: 'Spacejunkie',
    source: 'Spacejunkie.hu',
    date: '2025-04',
    sortDate: '2025-04-05', // reports on the final of 4 and 5 April
    lang: 'hu',
    title:
      'Műhold üdítősdobozban – Sajtóközlemény a CanSat Hungary 2025 döntőről',
    href: 'https://spacejunkie.hu/muhold-uditosdobozban-sajtokozlemeny-a-cansat-hungary-2025-dontorol/',
    image: IMG + 'spacejunkie-2025-04.jpg',
  },
  {
    key: 'Ttik',
    source: 'SZTE TTIK',
    date: '2025-04-03',
    lang: 'hu',
    title:
      '„Aki itt helytáll, előbb-utóbb az űriparban találhatja magát” – SZTE-s oktatók segítik a döntős diákokat a CanSat versenyen',
    href: 'https://sci.u-szeged.hu/sztehirek/2025-aprilis/aki-itt-helytall-elobb-utobb-az-uriparban-talalhatja-magat-szte-s-oktatok-segitik-a-dontos-diakokat-a-cansat-versenyen-',
    image: IMG + 'szte-ttik-2025-04.jpg',
  },
  {
    key: 'Radnoti2025',
    source: 'Radnóti Gimnázium',
    date: '2025-03-13',
    lang: 'hu',
    title: 'A 11.M csapata az űrrepülés küszöbén',
    href: 'https://radnoti-szeged.edu.hu/2025/03/13/a-11-m-az-urrepules-kuszoben/',
    image: IMG + 'radnoti-2025-03.jpg',
  },
];
