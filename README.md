# pompeii

**Nowenna Pompejańska.** Aplikacja PWA do śledzenia postępów w 54-dniowej Nowennie Pompejańskiej. Działa w 100% offline, bez backendu i bez logowania. Wszystkie dane są zapisywane wyłącznie w `localStorage` przeglądarki.

## Funkcje

- **Dziś:** numer dnia i część nowenny (błagalna 1–27 / dziękczynna 28–54), intencja, pasek postępu z 54 „paciorków” i kafelki części różańca. Pod każdą częścią jest 5 paciorków do zaznaczania pojedynczych dziesiątków; dotknięcie nazwy części zaznacza od razu wszystkie. Dzień jest ukończony po 15 dziesiątkach trzech obowiązkowych części; część światła jest opcjonalna.
- **Kalendarz:** siatka 54 dni z kolorowymi statusami (dni częściowe pokazują liczbę dziesiątków, np. 7/15). Kliknięcie dnia pozwala uzupełnić zaległe dziesiątki. Opcja „Przesuń daty o +1 dzień” wydłuża nowennę po opuszczonym dniu i można ją cofnąć.
- **Modlitwy:** pełna kolejność dnia: (1) modlitwy początkowe, (2) modlitwy wstępne różańca, (3) 15 tajemnic z opcjonalnymi klauzulami dominikańskimi, (4) modlitwy końcowe: Pod Twoją obronę, modlitwa błagalna lub dziękczynna (dobrana automatycznie do dnia), 3× akt strzelisty. Teksty są stałe; można powiększyć czcionkę.
- **Ustawienia:** edycja intencji i daty rozpoczęcia, tryb ciemny, archiwum, reset, eksport/import kopii zapasowej (JSON).

## Uruchomienie

```sh
npm install
npm run dev        # serwer deweloperski
npm test           # testy logiki domenowej (Vitest)
npm run build      # typecheck + build produkcyjny do dist/ (z service workerem)
npm run preview    # podgląd buildu produkcyjnego
```

Aby hostować aplikację w podkatalogu (np. GitHub Pages pod `/pompeii/`), zbuduj ją tak:

```sh
BASE_PATH=/pompeii/ npm run build
```

Ikony w `public/` są generowane skryptem `npm run icons` (wymaga `rsvg-convert` z librsvg).

## Struktura

```
src/
  domain/      czysta logika: daty, harmonogram 54 dni, przejścia stanu, walidacja danych
  hooks/       useNovenaStorage (localStorage + walidacja + synchronizacja kart), useToday, useTheme, useHashTab
  data/        teksty modlitw i tajemnic
  components/  elementy UI (kafelki, pasek postępu, okna dialogowe, kopia zapasowa)
  views/       ekrany: Setup, Dziś, Kalendarz, Modlitwy, Ustawienia
```
