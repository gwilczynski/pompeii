import { describe, expect, it } from 'vitest';
import { CLOSING_INVOCATION, CLOSING_PRAYERS, INTRO_PRAYERS, OPENING_FORMULA, SUB_TUUM } from './prayers';

// Teksty zatwierdzone przez autora aplikacji – nie mogą się zmienić przypadkiem.
describe('closing prayers', () => {
  it('keeps the exact text of the supplication prayer', () => {
    expect(CLOSING_PRAYERS.plea.text).toBe(
      'Pomnij, o miłosierna Panno Różańcowa z Pompejów, jako nigdy jeszcze nie słyszano, aby ktokolwiek z czcicieli Twoich, z Różańcem Twoim, pomocy Twej wzywający, miał być przez Ciebie opuszczony. Ach, nie gardź prośbą moją, o Matko Słowa Przedwiecznego, ale przez święty Twój Różaniec i przez upodobanie, jakie okazujesz dla Twej świątyni w Pompejach, wysłuchaj mnie dobrotliwie. Amen.',
    );
  });

  it('keeps the exact text of the thanksgiving prayer', () => {
    expect(CLOSING_PRAYERS.thanks.text).toBe(
      'Cóż Ci dać mogę, o Królowo pełna miłości? Moje całe życie poświęcam Tobie. Ile mi sił starczy, będę rozszerzać cześć Twoją, o Dziewico Różańca Świętego z Pompejów, bo gdy Twojej pomocy wezwałem, nawiedziła mnie łaska Boża. Wszędzie będę opowiadać o miłosierdziu, które mi wyświadczyłaś. O ile zdołam będę rozszerzać nabożeństwo do Różańca Świętego, wszystkim głosić będę, jak dobrotliwie obeszłaś się ze mną, aby i niegodni, tak jak i ja, grzesznicy, z zaufaniem do Ciebie się udawali. O, gdyby cały świat wiedział jak jesteś dobra, jaką masz litość nad cierpiącymi, wszystkie stworzenia uciekałyby się do Ciebie. Amen.',
    );
  });

  it('keeps the closing order texts', () => {
    expect(SUB_TUUM.text).toBe(
      'Pod Twoją obronę uciekamy się, święta Boża Rodzicielko, naszymi prośbami racz nie gardzić w potrzebach naszych, ale od wszelakich złych przygód racz nas zawsze wybawiać, Panno chwalebna i błogosławiona. O Pani nasza, Orędowniczko nasza, Pośredniczko nasza, Pocieszycielko nasza. Z Synem swoim nas pojednaj, Synowi swojemu nas polecaj, swojemu Synowi nas oddawaj.',
    );
    expect(CLOSING_INVOCATION).toBe('Królowo Różańca Świętego, módl się za nami!');
    expect(OPENING_FORMULA).toBe('Ten różaniec odmawiam na Twoją cześć, Królowo Różańca Świętego');
  });
});

describe('intro prayers', () => {
  it('keeps the exact texts in the prescribed order', () => {
    expect(INTRO_PRAYERS.map((p) => [p.title, p.repeat ?? 1, p.text])).toEqual([
      [
        'Wierzę w Boga',
        1,
        'Wierzę w Boga, Ojca Wszechmogącego, Stworzyciela nieba i ziemi i w Jezusa Chrystusa, Syna Jego Jedynego, Pana naszego, który się począł z Ducha Świętego. Narodził się z Marii Panny, umęczon pod Ponckim Piłatem, ukrzyżowan, umarł i pogrzebion, zstąpił do piekieł, trzeciego dnia zmartwychwstał, wstąpił na niebiosa, siedzi po prawicy Boga, Ojca Wszechmogącego, stamtąd przyjdzie sądzić żywych i umarłych. Wierzę w Ducha Świętego, święty Kościół powszechny, Świętych obcowanie, grzechów odpuszczenie, ciała zmartwychwstanie, żywot wieczny. Amen',
      ],
      [
        'Ojcze nasz',
        1,
        'Ojcze nasz, któryś jest w niebie, święć się imię Twoje; przyjdź królestwo Twoje; bądź wola Twoja jako w niebie tak i na ziemi; chleba naszego powszedniego daj nam dzisiaj; i odpuść nam nasze winy, jako i my odpuszczamy naszym winowajcom; i nie wódź nas na pokuszenie; ale nas zbaw od złego. Amen.',
      ],
      [
        'Zdrowaś Maryjo',
        3,
        'Zdrowaś Maryjo, łaski pełna, Pan z Tobą, błogosławionaś Ty między niewiastami, i błogosławiony owoc żywota Twojego, Jezus. Święta Maryjo, Matko Boża, módl się za nami grzesznymi teraz i w godzinę śmierci naszej. Amen.',
      ],
      ['Chwała Ojcu', 1, 'Chwała Ojcu i Synowi, i Duchowi Świętemu, jak była na początku, teraz i zawsze, i na wieki wieków. Amen.'],
    ]);
  });
});
