import type { PartKey, Phase } from '../domain/novena';

/* Teksty modlitw są stałe – nie podlegają edycji w aplikacji. */

export interface Prayer {
  title: string;
  text: string;
  /** Ile razy odmawiamy (np. 3 × Zdrowaś Maryjo). */
  repeat?: number;
}

/* A. Modlitwy początkowe – raz dziennie */

export const SIGN_OF_THE_CROSS = 'Przeżegnaj się znakiem krzyża';

export const INTENTION_NOTE =
  'Podaj intencję swojej nowenny pompejańskiej. Intencja jest jedna we wszystkich dniach nowenny pompejańskiej.';

/** Akt strzelisty na początek. */
export const OPENING_FORMULA = 'Ten różaniec odmawiam na Twoją cześć, Królowo Różańca Świętego';

/* B. Modlitwy wstępne różańca – raz dziennie */

export const INTRO_PRAYERS: readonly Prayer[] = [
  {
    title: 'Wierzę w Boga',
    text:
      'Wierzę w Boga, Ojca Wszechmogącego, Stworzyciela nieba i ziemi i w Jezusa Chrystusa, Syna Jego Jedynego, ' +
      'Pana naszego, który się począł z Ducha Świętego. Narodził się z Marii Panny, umęczon pod Ponckim Piłatem, ' +
      'ukrzyżowan, umarł i pogrzebion, zstąpił do piekieł, trzeciego dnia zmartwychwstał, wstąpił na niebiosa, ' +
      'siedzi po prawicy Boga, Ojca Wszechmogącego, stamtąd przyjdzie sądzić żywych i umarłych. ' +
      'Wierzę w Ducha Świętego, święty Kościół powszechny, Świętych obcowanie, grzechów odpuszczenie, ' +
      'ciała zmartwychwstanie, żywot wieczny. Amen',
  },
  {
    title: 'Ojcze nasz',
    text:
      'Ojcze nasz, któryś jest w niebie, święć się imię Twoje; przyjdź królestwo Twoje; ' +
      'bądź wola Twoja jako w niebie tak i na ziemi; chleba naszego powszedniego daj nam dzisiaj; ' +
      'i odpuść nam nasze winy, jako i my odpuszczamy naszym winowajcom; i nie wódź nas na pokuszenie; ' +
      'ale nas zbaw od złego. Amen.',
  },
  {
    title: 'Zdrowaś Maryjo',
    repeat: 3,
    text:
      'Zdrowaś Maryjo, łaski pełna, Pan z Tobą, błogosławionaś Ty między niewiastami, ' +
      'i błogosławiony owoc żywota Twojego, Jezus. Święta Maryjo, Matko Boża, ' +
      'módl się za nami grzesznymi teraz i w godzinę śmierci naszej. Amen.',
  },
  {
    title: 'Chwała Ojcu',
    text: 'Chwała Ojcu i Synowi, i Duchowi Świętemu, jak była na początku, teraz i zawsze, i na wieki wieków. Amen.',
  },
];

/* D. Modlitwy końcowe – po 15 tajemnicach: Pod Twoją obronę → błagalna/dziękczynna → 3 × akt strzelisty → znak krzyża */

export const SUB_TUUM: Prayer = {
  title: 'Pod Twoją obronę',
  text:
    'Pod Twoją obronę uciekamy się, święta Boża Rodzicielko, naszymi prośbami racz nie gardzić w potrzebach naszych, ' +
    'ale od wszelakich złych przygód racz nas zawsze wybawiać, Panno chwalebna i błogosławiona. ' +
    'O Pani nasza, Orędowniczko nasza, Pośredniczko nasza, Pocieszycielko nasza. ' +
    'Z Synem swoim nas pojednaj, Synowi swojemu nas polecaj, swojemu Synowi nas oddawaj.',
};

/** Akt strzelisty na zakończenie – odmawiany trzykrotnie. */
export const CLOSING_INVOCATION = 'Królowo Różańca Świętego, módl się za nami!';

export interface ClosingPrayer {
  phase: Phase;
  title: string;
  days: string;
  text: string;
}

export const CLOSING_PRAYERS: Record<Phase, ClosingPrayer> = {
  plea: {
    phase: 'plea',
    title: 'Modlitwa błagalna',
    days: 'dni 1–27',
    text:
      'Pomnij, o miłosierna Panno Różańcowa z Pompejów, jako nigdy jeszcze nie słyszano, aby ktokolwiek ' +
      'z czcicieli Twoich, z Różańcem Twoim, pomocy Twej wzywający, miał być przez Ciebie opuszczony. ' +
      'Ach, nie gardź prośbą moją, o Matko Słowa Przedwiecznego, ale przez święty Twój Różaniec ' +
      'i przez upodobanie, jakie okazujesz dla Twej świątyni w Pompejach, wysłuchaj mnie dobrotliwie. Amen.',
  },
  thanks: {
    phase: 'thanks',
    title: 'Modlitwa dziękczynna',
    days: 'dni 28–54',
    text:
      'Cóż Ci dać mogę, o Królowo pełna miłości? Moje całe życie poświęcam Tobie. ' +
      'Ile mi sił starczy, będę rozszerzać cześć Twoją, o Dziewico Różańca Świętego z Pompejów, ' +
      'bo gdy Twojej pomocy wezwałem, nawiedziła mnie łaska Boża. ' +
      'Wszędzie będę opowiadać o miłosierdziu, które mi wyświadczyłaś. ' +
      'O ile zdołam będę rozszerzać nabożeństwo do Różańca Świętego, wszystkim głosić będę, ' +
      'jak dobrotliwie obeszłaś się ze mną, aby i niegodni, tak jak i ja, grzesznicy, z zaufaniem do Ciebie się udawali. ' +
      'O, gdyby cały świat wiedział jak jesteś dobra, jaką masz litość nad cierpiącymi, ' +
      'wszystkie stworzenia uciekałyby się do Ciebie. Amen.',
  },
};

/** Ogólne zasady nowenny (szczegółowa kolejność modlitw jest w zakładce Modlitwy). */
export const HOW_TO_PRAY: readonly string[] = [
  'Przez 54 dni odmawiaj codziennie trzy części różańca – 15 tajemnic: radosne, bolesne i chwalebne. Część światła jest nieobowiązkowa.',
  'Dni 1–27 to część błagalna, dni 28–54 – dziękczynna.',
  'Intencja jest jedna we wszystkich dniach nowenny.',
  'Modlitwy początkowe i wstępne odmawiasz raz dziennie, przed pierwszą tajemnicą. Modlitwy końcowe – raz dziennie, po 15 tajemnicach.',
  'Opuszczony dzień uzupełnij w kalendarzu albo przesuń daty o jeden dzień.',
];

export interface Mystery {
  title: string;
  /** Klauzula dominikańska – dopowiedzenie po słowie „Jezus” w każdym Zdrowaś Maryjo. */
  clause: string;
}

export interface RosaryPart {
  key: PartKey;
  /** „Radosna” */
  name: string;
  /** „Tajemnice radosne” */
  mysteriesTitle: string;
  optional: boolean;
  mysteries: readonly Mystery[];
}

export const ROSARY_PARTS: Record<PartKey, RosaryPart> = {
  joyful: {
    key: 'joyful',
    name: 'Radosna',
    mysteriesTitle: 'Tajemnice radosne',
    optional: false,
    mysteries: [
      { title: 'Zwiastowanie Najświętszej Maryi Pannie', clause: 'którego z Ducha Świętego poczęłaś' },
      { title: 'Nawiedzenie świętej Elżbiety', clause: 'którego nawiedzając Elżbietę nosiłaś' },
      { title: 'Narodzenie Pana Jezusa', clause: 'którego w Betlejem porodziłaś' },
      { title: 'Ofiarowanie Pana Jezusa w świątyni', clause: 'którego w świątyni ofiarowałaś' },
      { title: 'Odnalezienie Pana Jezusa w świątyni', clause: 'którego w świątyni odnalazłaś' },
    ],
  },
  luminous: {
    key: 'luminous',
    name: 'Światła',
    mysteriesTitle: 'Tajemnice światła',
    optional: true,
    mysteries: [
      { title: 'Chrzest Pana Jezusa w Jordanie', clause: 'który został ochrzczony w Jordanie' },
      { title: 'Objawienie się Pana Jezusa w Kanie Galilejskiej', clause: 'który objawił swoją chwałę w Kanie Galilejskiej' },
      { title: 'Głoszenie Królestwa Bożego i wzywanie do nawrócenia', clause: 'który głosił Królestwo Boże i wzywał do nawrócenia' },
      { title: 'Przemienienie Pańskie na górze Tabor', clause: 'który przemienił się na górze Tabor' },
      { title: 'Ustanowienie Eucharystii', clause: 'który ustanowił Eucharystię' },
    ],
  },
  sorrowful: {
    key: 'sorrowful',
    name: 'Bolesna',
    mysteriesTitle: 'Tajemnice bolesne',
    optional: false,
    mysteries: [
      { title: 'Modlitwa Pana Jezusa w Ogrójcu', clause: 'który za nas krwawym potem się pocił' },
      { title: 'Biczowanie Pana Jezusa', clause: 'który za nas był biczowany' },
      { title: 'Cierniem ukoronowanie Pana Jezusa', clause: 'który za nas cierniem był ukoronowany' },
      { title: 'Dźwiganie krzyża', clause: 'który za nas dźwigał ciężki krzyż' },
      { title: 'Ukrzyżowanie i śmierć Pana Jezusa', clause: 'który za nas był ukrzyżowany' },
    ],
  },
  glorious: {
    key: 'glorious',
    name: 'Chwalebna',
    mysteriesTitle: 'Tajemnice chwalebne',
    optional: false,
    mysteries: [
      { title: 'Zmartwychwstanie Pana Jezusa', clause: 'który zmartwychwstał' },
      { title: 'Wniebowstąpienie Pana Jezusa', clause: 'który wstąpił do nieba' },
      { title: 'Zesłanie Ducha Świętego', clause: 'który zesłał Ducha Świętego' },
      { title: 'Wniebowzięcie Najświętszej Maryi Panny', clause: 'który Cię, Panno, wziął do nieba' },
      { title: 'Ukoronowanie Maryi na Królową nieba i ziemi', clause: 'który Cię, Panno, w niebie ukoronował' },
    ],
  },
};
