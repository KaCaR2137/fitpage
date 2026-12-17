# FitPage — strona wizytówka (projekt własny)

Jednostronicowa strona wizytówkowa działalności **FitPage** — tworzenie stron
internetowych dla całej branży sportowej: trenerzy, instruktorzy (joga, pilates,
padel, taniec, sztuki walki, bieganie), dietetycy, studia treningowe i małe
siłownie. Klient = właściciel FitPage.

Uniwersalny standard: skill `strona-wizytowka-trenera`. Ten plik = specyfika
tego zlecenia.

## Ton / narracja
**Od 15.10.2026: 1. os. liczby pojedynczej, rodzaj męski** („projektuję”,
„pomagam”, „odezwę się”, „przygotowałem”). FitPage to jednoosobowa marka
i strona mówi to wprost: sekcja „O mnie” (`#o-mnie`, link „O mnie” w nav
i stopce) zaczyna się od „FitPage prowadzę sam”, a JSON-LD organizacji ma
`founder` (Kacper Barczak). Wcześniej obowiązywała 1. os. l. mnogiej
(„zespół”), już nieaktualne. Zostaje „my” obejmujące klienta i mnie razem
(„umówimy się na rozmowę”, „ułożymy je razem”, „Zaczynamy?”). Klasy CSS
`.o-nas*` zostały bez zmian (wewnętrzne nazwy). Wyjątek: treść zgód w
formularzu (mówi w nich odwiedzający, „wyrażam zgodę”) oraz zwroty do
odwiedzającego pozostają w 2. os. („Twojej”, „możesz”).

## Stack
Czysty HTML/CSS/JS, bez frameworków i build stepu. Pliki: `index.html`,
`kontakt.html`, `proces.html`, `dziekujemy.html`, `style.css`, `script.js`
(CSS i JS współdzielone przez wszystkie strony).

## Deploy
Cloudflare Workers & Pages, projekt podłączony bezpośrednio do repo GitHub
(`KaCaR2137/fitpage`, branch `main`) — Workers & Pages → Create → Pages →
Import an existing Git repository. Automatyczny build/deploy przy każdym
pushu na `main`, bez lokalnego `wrangler.toml` ani CLI — cała konfiguracja
żyje po stronie dashboardu Cloudflare. Docelowa domena `fitpage.pl` jest
już podłączona i żywa (potwierdzone 17.09.2026: HTTP 200, serwuje tę samą
treść) — to na nią wskazują teraz `sitemap.xml`, `robots.txt`, wszystkie
`<link rel="canonical">` i przekierowania `_next` Formspree. Techniczny
adres Cloudflare (`https://fitpage.kacperbarczak11.workers.dev`) wciąż
działa równolegle jako dev/fallback URL, ale nie jest już nigdzie w kodzie
wskazywany jako docelowy.

Cały root repo trafia jako publiczne assety (brak build stepu), stąd
`.assetsignore` w korzeniu repo — bez niego `PRODUCT.md`, `DESIGN.md`,
`CLAUDE.md`, `.impeccable/`, `.git/` byłyby publicznie dostępne pod swoimi
ścieżkami. Format identyczny jak `.gitignore`, podejście „domyślnie ukryj
wszystko” (`*`) + jawne odsłonięcie plików strony (`!*.html`, `!style.css`
itd.) — nie rosnąca lista zakazów.

## Obrazy — WebP z fallbackiem
Wszystkie zdjęcia/grafiki użyte przez `<img>` (logo, mockup telefonu) mają
teraz WebP obok oryginału (PNG) i są wpięte przez
`<picture><source type="image/webp">...<img></picture>` — nowoczesna
przeglądarka pobiera tylko WebP (zweryfikowane: oryginał PNG/JPG w ogóle
nie trafia do sieci, `performance.getEntriesByType('resource')` to
potwierdza), starsza dostaje `<img>` z oryginałem. Konwersja przez Pillow
(`sips` na tym macOS nie zapisuje WebP) — grafiki płaskie/z przezroczystością
(logo, favicony) na `quality=90` (lżejsze niż lossless przy tej treści),
zdjęcia (JPG) na `quality=80`. Oszczędność łącznie ok. 77% (896KB → 204KB
dla wszystkich siedmiu plików).

**Tła CSS (`background-image` na `.hero--cover`, zdjęcia artykułów) NIE
używają `<picture>`** — ten tag działa tylko dla `<img>`, nie dla CSS.
Zamiast tego dwie warstwowe deklaracje w tym samym atrybucie `style`: zwykły
`url()` jako pierwsza (fallback, każda przeglądarka), potem
`image-set(url(...) type('image/webp'), url(...) type('image/jpeg'))` jako
druga — przeglądarka, która nie rozumie `image-set()`, po prostu ignoruje tę
deklarację i zostaje przy pierwszej.

**Favicony (`<link rel="icon">`, `apple-touch-icon`) zostały PNG-only** —
`<picture>` nie dotyczy `<link>`, więc nie ma tu odpowiednika tej samej
techniki; podwójne `<link rel="icon" type="...">` per format to inny
mechanizm, celowo pominięty (pliki i tak ważą 1-26 KB, zysk pomijalny
względem złożoności). `images/favicon-32.webp`/`images/favicon-512.webp`
istnieją na dysku (wygenerowane przy okazji), ale **nic ich nie
referencjuje** — zostały jako gotowe źródło, gdyby kiedyś ta technika
miała sens.

**Kolejny nowy obraz w `images/` lub przy artykule:** wygeneruj też jego
`.webp` (Pillow, jak wyżej) i owiń istniejący `<img>` w `<picture>` /
dodaj drugą warstwę `background-image` — ta sama zasada co przy artykułach
(patrz "Workflow wklejania artykułu" niżej), nie osobny, ręczny wybór za
każdym razem.

`images/logo-fitpage.png` — druga wersja loga od klienta (16.09.2026,
zastąpiła pierwszą, 2000×2000). Źródło: `_zrodla/logo2.png`
(596×596, realnie przezroczyste tło — zweryfikowane programowo, alfa=0 w
rogach i poza kształtem), użyty wprost bez zmiany rozmiaru (nadal z
zapasem rozdzielczości przy wyświetlaniu w 44px/125px przez CSS). Z niego
wygenerowane (Pillow) `images/logo-fitpage.webp` (jakość 90, jak inne
płaskie/przezroczyste grafiki) oraz — przez `resize` w Pillow, nie `sips` —
dwa favicony: `images/favicon-32.png` i `images/favicon-512.png` — te same
nazwy plików co poprzednio, więc `<head>` nie wymagał żadnej zmiany. Dwa
pozostałe warianty od klienta zostały w repo jako referencja/źródło, nic
ich nie używa: `logo1.svg` (pełne logo, ikona + wektorowy napis „FitPage” —
napis w nav/stopce to wciąż żywy tekst w Fraunces, nie ten SVG) i
`logo3.png` (wariant „badge" — pełne, nieprzezroczyste ciemnozielone
zaokrąglone tło, nie pasował do „przezroczyste tło"). Żaden z tych trzech
plików nie jest w `.assetsignore` allowlist, więc pozostają niepubliczne.

**Źródła logo leżą w `_zrodla/` (od 08.12.2026):** `logo1.svg`, `logo2.png`,
`logo3.png` i `tlologo.jpg` (wzór grafiki intro), przeniesione z korzenia
repo. Strona się do nich nie odwołuje, ale to jedyne oryginały (wektor i
pełna rozdzielczość), więc nie usuwać. `.assetsignore` ich nie odsłania i
dodatkowo ma jawne `_zrodla/` na końcu, żeby nawet plik `.html` w tym
folderze nie trafił do publicznych assetów. Nowe logo albo zmiana faviconów:
generuj z `_zrodla/logo2.png` (lub z `logo1.svg`).

W nav logo to teraz para: ikona (`.nav__logo-img`, `44px` wysokości) + napis
`.nav__logo-text` „FitPage” (waga 800, `1.3rem`, tracking -0.03em) obok
siebie (`gap: 10px`) — rozmiar dobrany tak, żeby cały układ miał wysokość
zbliżoną do `.nav__cta` (zmierzone: `44px` vs `~43px`). `alt=""` na obrazku,
bo widoczny tekst obok przejmuje rolę nazwy dostępności — inaczej czytnik
ekranu ogłosiłby „FitPage” dwa razy.

Splash: przebudowany 30.09.2026-01.10.2026 — dwa warianty naraz w DOM na
każdej stronie, `.splash--new` i `.splash--old`, tylko jeden widoczny
naraz. Pierwsze wejście w sesji (`sessionStorage`, inline `<script>` w
`<head>`, sprawdzane przed pierwszym renderem — zero mignięcia) pokazuje
`.splash--new`: pełnoekranowe tło `--accent`→`--canvas`, ikona (osobny,
wygenerowany Pillow wariant kremowy, `images/logo-fitpage-cream.png`) +
napis „FitPage” wchodzą, potem oba przechodzą kolorem na zielony w parze
z tłem robiącym odwrotnie, `1.6s`. Każde kolejne wejście na jakąkolwiek
stronę w tej samej sesji pokazuje `.splash--old` — dokładnie tę
implementację, która działała przed przebudową (pojedyncze zielone logo,
fade+scale, stałe tło `--canvas`, `1.44s`) — decyzja klienta: nowy splash
jako jednorazowe powitanie, stary jako lżejszy akcent przy każdym kolejnym
wejściu, nie cisza. Czysty CSS, `animation-fill-mode: forwards` na obu
wariantach — nie wymaga JS do zniknięcia, więc działa też bez niego;
jedyny JS-owy dodatek to pomijanie klikiem/klawiszem (`script.js`).
Pierwszy klik/klawisz dodaje `.splash--skip` (ściska animację do ~0 przez
`animation-duration`, nie `animation: none` — każda kończy swoją krzywą
bez skoku). `prefers-reduced-motion`: żaden wariant się nie renderuje
(`display:none !important` — `!important` konieczne, bo selektor
przełącznika `.splash-repeat .splash--old` ma wyższą swoistość niż
jednoklasowa reguła media i bez tego by ją przebił), zero opóźnienia w
dostępie do treści. Pełny opis obu wariantów i uzasadnienie techniki w
`DESIGN.md`, sekcja „Splash intro”.

**Intro na stronie głównej (od 20.10.2026, tylko `index.html`).** Zamiast
splasha: dwa koła z laptopem `</>` i sztangą (SVG 1:1 z
`~/fitpage/iggrafiki/okladka-fb-zrodlo.html`, wzór `_zrodla/tlologo.jpg`) wjeżdżają z
boków na tle `#1F3D2B`, część wspólna się rozjaśnia, w niej logo kremowe i
napis FitPage, nakładka znika; razem 1,8 s. Raz na sesję
(`sessionStorage.fitpageIntroShown`), nigdy przy reduced motion, klik/dotyk
albo klawisz zamyka od razu. Nakładka siedzi w `<template id="intro-szablon">`
i trafia do DOM tylko wtedy, gdy ma grać (krótki skrypt na początku
`<body>`), więc kolejne wejścia nic nie pobierają. Style: sekcja INTRO w
`style.css`. Sprawdzone: LCP ten sam element i czas z intro i bez. Pozostałe
strony mają dalej stary splash; index ustawia `fitpageSplashShown`, więc po
wejściu na główną podstrony pokazują lżejszy wariant.

**Poprawki po krytyce strony głównej (20.10.2026, `.impeccable/critique/2026-10-20T14-32-57Z__index-html.md`).**
- Hero `.hero--podzielony`: od 900px tekst z lewej, makieta `mockup1` z prawej
  (`fetchpriority="high"`, to teraz LCP); na telefonie makieta pod tekstem,
  „Zobacz cennik” jako link tekstowy, nie drugi przycisk. Pod CTA dopisek o
  krótkim briefie (ok. 5 minut). „Co dostajesz” bez makiety: tytuł + 4 punkty 2x2.
- Pakiet Trener: plakietka „Polecam trenerom” zamiast „Najczęściej wybierany”
  (nie ma historii klientów, PRODUCT.md), też na `cennik.html`. Lead cennika:
  wybór pakietu nie zobowiązuje + link do FAQ; „lokalne SEO” opisane słowami.
  Na telefonie pasek cennika startuje od Start (wcześniej od Trener).
- **09.12.2026: pakiet Trener przemianowany na „Pełny”** (strona mówi do całej
  branży, nie tylko do trenerów). Plakietka „Polecam większości”, przycisk
  „Wybieram Pełny”, link `kontakt.html?pakiet=Pelny`. `script.js` (v12) mapuje
  stare `?pakiet=Trener` i `?pakiet=Pełny` na „Pełny”. Teksty ogólne (title,
  meta, H1, og:image:alt) mówią o trenerach, instruktorach, dietetykach
  i studiach; strona trenera i artykuły zostają pod trenerów (zmieniona tylko
  nazwa pakietu).
- **Od 09.12.2026 obowiązuje `images/og-image-v2.png`** (napis „Strony
  internetowe dla trenerów, instruktorów, dietetyków i studiów”) w og:image,
  twitter:image i JSON-LD na wszystkich stronach. Stary `images/og-image.png`
  zostaje w repo, ale nic go nie używa.
- Pasek dyscyplin: doszła Dietetyka (9 pozycji, 108 s), pauza na hover/fokus
  i przycisk pauzy (`.trainings__pauza`, aria-pressed), ukryty przy reduced motion.
- „O mnie”: „Kacper Barczak, Poznań” na górze, akapit o specjalizacjach przed
  „Czytaj dalej”; komentarz w HTML i style `.o-nas__portret` czekają na portret.
  CTA na dole: „Odpisuję osobiście, Kacper Barczak” + e-mail.
- „Jak pracuję”: kafelki to linki do `proces.html#etap-1..5`.
- Bez `text-shadow` na zwykłych akapitach (tylko nagłówki). Tagi artykułów na
  telefonie jako obrysowane pigułki, pigułki z 6px paddingu. Kropki pod
  miniaturami stylów na telefonie (script.js 5d).
- Stopka (wszystkie strony): kropka przed e-mailem w `.footer__kropka`, ukryta,
  gdy elementy stoją jeden pod drugim (do 899px); wiersz dopiero od 900px.
- `style.css?v=18`, `script.js?v=7`.

**SEO, część 1 (20.10.2026): podstrony ofertowe pod zawody.**
- `strona-dla-trenera-personalnego.html` (fraza „strona internetowa dla trenera
  personalnego”) i `strona-dla-dietetyka.html` („strona internetowa dla
  dietetyka”): hero z H1, „Czego potrzebuje strona …” (4 punkty), „Co dostajesz”
  (Trener od 1890 zł / Start od 990 zł, ceny z cennika), skrót procesu z linkami
  do `proces.html#etap-N`, 2 miniatury stylów (trener: Mocny, Dynamiczny;
  dietetyk: Jasny, Minimalny), 5 pytań FAQ pod zawód (`name="faq-<slug>"`),
  CTA. JSON-LD: Service + BreadcrumbList + FAQPage. Treść różna na obu stronach.
- Artykuł `artykuly/strona-dla-dietetyka.html` przemianowany na „Co powinna mieć
  strona dietetyka: 7 elementów”, żeby nie konkurował z podstroną; linkuje do niej.
  Artykuły o trenerach (jak-wyroznic, jak-zdobyc, trener-w-silowni) linkują do
  podstrony trenera w istniejących fragmentach zdań.
- Strona główna: title „Strony internetowe dla trenerów i dietetyków | FitPage”,
  H1 to mały nadtytuł `.hero__nadtytul` nad hasłem, hasło to `<p class="hero__title">`
  (wygląd bez zmian, sprawdzone w computed styles). Sekcja „Dla kogo projektuję”
  `.dla-kogo` z linkami do obu podstron.
- Linki „Strona dla trenera” i „Strona dla dietetyka” w stopce wszystkich stron,
  wpisy w sitemap.xml, llms.txt i `_redirects`. `style.css?v=19`.

**Podstrony ofertowe z ilustracjami (20.10.2026).** Obie podstrony dostały
ilustracje w stylu okładek artykułów, wyłącznie HTML/CSS/SVG inline (sekcja
„PODSTRONY OFERTOWE: ilustracje” na końcu `style.css`). Treść, FAQ i JSON-LD
bez zmian (sprawdzone porównaniem z poprzednią wersją).
- Hero: od 900px tekst | scena (`.scena`, `aria-hidden`): telefon `.telefon`
  (wnętrze w jednostkach `cqi`, obrót 4°) z przykładową stroną „Ola · trenerka
  personalna” / „Anna · dietetyk” + 3 pływające `.karta-ui`, u dietetyka talerz
  SVG z okładki. Bez podpisu pod sceną (usunięty na życzenie klienta). Do 560px telefon
  188px, prosto, jedna karta.
- „Czego potrzebuje strona…”: `<ul class="potrzeby__lista">`, punkty `.potrzeba`
  z ilustracją UI (`.ui*`), od 900px szeroki / dwa obok siebie / szeroki odwrócony;
  `dt` zamienione na `h3`, teksty 1:1.
- Proces: ten sam komponent `.os`/`.etap` co proces.html (termin + nazwa-link),
  na ciemnozielonej `.sekcja-ciemna` z łukiem (`border-radius: 50% / 56px`).
- Style: `.oferta-style`, miniatury 800px w ramce przeglądarki, hover.
- CTA: `.cta-venn` na zieleni z łukiem u góry, dwa koła (laptop `</>` + sztanga,
  u dietetyka talerz), „Umów konsultację” w części wspólnej.
- Ruch: unoszenie kart (`translate`, nie `transform`) i rozjazd kół przy
  `.reveal` tylko pod `prefers-reduced-motion: no-preference`.
- Po audycie (20.10.2026): karty unoszą się raz i wracają w ciągu 5 s (bez
  pętli, WCAG 2.2.2); w telefonie pasek adresu `przyklad-ola.fitpage.pl` /
  `przyklad-anna.fitpage.pl` zamiast podpisu pod sceną (makieta = przykład,
  nie opinie o FitPage); cały blok etapu na osi to cel kliknięcia (min. 44px);
  siatka stylów `minmax(0, 1fr)` (było przewijanie w bok na 320px); gwiazdki
  i ptaszki to maski SVG, nie glify; kolory makiet jako zmienne w `:root`
  sekcji ilustracji. Wyjątek ciemnych pasm opisany w DESIGN.md.
  `style.css?v=21` na wszystkich stronach.

## Strony
**Aktualna kolejność (13.10.2026, po krytyce impeccable 24/36):** Nav (O nas /
Proces / FAQ / Artykuły + CTA, na wszystkich stronach) → Hero → Atuty (zaraz
pod CTA w hero) → Treningi (pasek) → **Co dostajesz** (`#co-dostajesz`:
`mockup1.png` bez podpisu (usunięty 19.10.2026) + lista 4 punktów `<dl>`) →
O nas (sam tekst o standardzie z analizy ~20 stron trenerów + pasek 5 etapów
procesu z linkiem do `proces.html`; **panel terminala usunięty**) → Portfolio
(ukryte, `hidden`) → Artykuły → CTA „Zaczynamy?” (opisuje, co się dzieje po
kliknięciu). Pulsuje tylko CTA w hero, 3 razy. Splash skrócony: nowy 1s,
stary 0,6s. Opis niżej jest historyczny tam, gdzie się z tym nie zgadza.

**`index.html`** — sekcje w kolejności:
1. Nav — logo (`.nav__logo-img` 44px + `.nav__logo-text` „FitPage”) + linki do
   sekcji (O nas, Portfolio, Proces, FAQ) + CTA „Umów konsultację” →
   `kontakt.html`, wszystko wewnątrz `.nav__right` (sticky, menu mobilne <
   700px). **CTA nie chowa się do hamburgera** — poniżej 700px znika tylko
   `.nav__links` (same linki tekstowe); przycisk zostaje widoczny w pasku nav
   obok hamburgera (dopasowany rozmiar: `10px 14px` padding → `11px 14px` od
   poprawki wysokości dotykowej niżej, `0.85rem`, `148×44px`, mieści się bez
   zawijania obok 44px hamburgera). Naprawione przez `/impeccable adapt` po
   krytyce, która złapała, że ukrywanie głównej akcji konwersji za
   hamburgerem kosztuje na stronie, której odbiorcy są w większości mobilni
   (PRODUCT.md). **Historia (nieaktualna liczba linków, zasada nadal
   obowiązuje):** z 7 elementami (6 linków + CTA, po dodaniu linku „Opinie”)
   `gap: 26px` przestał się mieścić w oknie 700-709px — naprawione
   zmniejszeniem `gap` do `20px`. Później (`/impeccable critique`, patrz
   niżej) `.nav__links` zredukowane do 4 linków (Artykuły/Opinie przeniesione
   do stopki), więc ten konkretny overflow już się nie powtórzy przy żadnej
   dotychczasowej szerokości — `gap: 20px` zostaje bez zmian, po prostu z
   większym zapasem niż wtedy. `.nav__cta` dobite do pełnych `44px` wysokości
   (WCAG 2.5.5/2.5.8, ten sam próg co `.nav__toggle`) pionowym paddingiem
   `11px` zamiast `10px` — poziomy padding/szerokość bez zmian.
   **Wąskie telefony (19.09.2026):** pełny pasek (logo 44 + napis 72 + CTA
   149 + hamburger 44 + odstępy + padding) potrzebuje ~385px. Poniżej tego
   `.nav__logo-img` (wtedy `height: 44px; width: auto` jako element flex)
   był ściskany wszerz — zmierzone: 34×44 przy 375px, 19×44 przy 360px,
   0×44 przy 320px — stąd „rozciągnięte wzdłuż” logo na części telefonów.
   Naprawa: ikona ma jawne `44×44` + `flex-shrink: 0`, a nav się zagęszcza
   w dwóch progach — `≤385px` (mniejsze odstępy, padding kontenera 16px,
   napis `1.1rem`, CTA `0.8rem` z pionowym paddingiem 12px = 44px) i
   `≤349px` (napis „FitPage” ukryty technika visually-hidden, nie
   `display:none`, żeby link do strony głównej zachował nazwę dostępności).
   Przy zmianie zawartości paska (nowy link, dłuższy CTA) sprawdź szerokości
   320/360/375/390 — ikona ma zawsze zostać 44×44.
2. Hero — „Niech Twoja forma nie będzie jedyną wizytówką” + podtytuł + CTA „Umów konsultację”
3. Treningi (pasek) — poziomy, zapętlony marquee (`.trainings`) z 8 ikonami+etykietami
   rodzajów treningu (trening siłowy, bieganie, pilates, balet, joga, boks,
   kolarstwo, pływanie), wzorowany na sekcji „Dla kogo” z marta-strona-trener.netlify.app.
   CSS-owa pętla bez JS: dwie kopie listy w jednym torze, `translateX(0 → -50%)`,
   `96s linear infinite`; druga kopia `aria-hidden`. Każda kopia to 3 przebiegi
   8 dyscyplin (3568px, szersza niż ekran 2560px; przy 1 przebiegu ~1189px
   na szerokich ekranach zostawał pusty pas), powtórzenia w pierwszej kopii
   też `aria-hidden`. Tempo ~37px/s jak przed zmianą. Pod
   `prefers-reduced-motion` pasek stoi: 8 dyscyplin raz, zawinięte i
   wyśrodkowane. Ikony neutralne, zielona kropka-separator jako jedyny akcent.
4. O nas — tekst + dekoracyjny panel terminala obok, po prawej (zastąpił
   22.09.2026 mockup telefonu `mockup1.png` — patrz „Panel terminala"
   niżej). Układ `.o-nas__grid` (flex): mobile = kolumna (panel pod
   tekstem), od 900px = wiersz tekst | panel. id `#o-nas`, klasa `.o-nas`.
   `mockup1.png`/`.webp` zostają w repo i w `.assetsignore` (nic ich nie
   usuwało z allowlisty), ale od tej zmiany nic ich już nie referencjuje —
   martwy, publiczny plik, nie źródło błędu, po prostu nieużywany zasób
   (ten sam status co `logo1.svg`/`logo3.png`, patrz „Obrazy" wyżej —
   różnica: te dwa NIE są w allowliście, mockup1 wciąż jest).

   **Panel terminala (`.o-nas__terminal`)** — ciemna karta (`#1A1A1A`,
   `border-radius: 16px`), pozioma proporcja (zmierzone: 420×306 na
   desktopie, ~1.4:1 — świadomie NIE wąska ramka telefonu jak poprzednio),
   `max-width: 420px` (mobile: `width: 100%` do tego limitu). Pasek tytułu
   (`.terminal__bar`) — 3 kropki styl macOS (`#FF5F57`/`#FEBC2E`/`#28C840`)
   + napis „fitpage — terminal”. **Treść (`.terminal__code`), zmieniona
   22.09.2026 z demo-kodu na czyste CTA** — pierwsza wersja pokazywała
   token CSS, sekwencję `git add/commit/push` z realnymi hashami commitów
   i wynik `npx impeccable audit` (ambientowy „kod w tle”, do skanowania
   wzrokiem, nie do czytania słowo w słowo); zastąpiona krótką, w pełni
   czytelną wiadomością: `$ whoami` → „trener personalny? Twoja strona
   czeka”, `$ status` → „gotowa · czytelna · Twoja”, `$ echo "Umów
   bezpłatną konsultację"` + `$ open fitpage.pl/kontakt` (ostatnia para bez
   wyniku pod spodem — to sam koniec sekwencji). Kolory tokenów: tylko
   `.t-prompt` (znak „$”) i `.t-str` (tekst w cudzysłowie) zostały —
   `.t-c`/`.t-kw`/`.t-var`/`.t-fn`/`.t-ok`/`.t-muted` usunięte razem z
   poprzednią treścią, jedyną, która ich używała; dopisz analogiczną klasę
   zamiast nadużywać tych dwóch, jeśli treść znów urośnie o inne typy
   tokenów. Reszta tekstu (linie „trener personalny...”/„gotowa...”, i
   `open fitpage.pl/kontakt`) zostaje domyślnym kolorem `.terminal__code`
   (`#D4D4D4`), bez owijania w `<a>` — to ma być czysty tekst w stylu
   terminala, nie klikalny link. Kolory wpisane na sztywno, nie przez
   zmienne `--text`/`--muted`/itd., bo to osobny, ciemny mikroukład
   niezależny od jasnej palety reszty strony.

   **Pętla przewijania** — dokładnie ten sam trik co `.trainings-scroll`
   (patrz „Treningi” wyżej), tylko w pionie: treść zdublowana 1:1 wewnątrz
   `.terminal__scroll`, `@keyframes terminal-scroll` jedzie
   `translateY(0) → translateY(-50%)` — stałe tempo (`linear`, bez
   easingu), żeby pętla nie przyspieszała/zwalniała przy każdym
   powtórzeniu. Czas (`animation-duration`) przeliczany przy każdej
   zmianie treści z wysokości jednej kopii, nie wpisywany na sztywno raz —
   po skróceniu treści do CTA (22.09.2026, ~210px/kopia) zamiast trzymać
   tempo z wersji kod-jako-tło (~19px/s) tempo świadomie zwolnione do
   ~9,5px/s (`22s`), bo ta treść ma być czytana w trakcie przewijania, nie
   tylko migać w tle jak poprzednia. Pełne rozumowanie i wzór przeliczenia
   w komentarzu przy `.terminal__scroll` w `style.css` — tam, nie tutaj, bo
   to jedyne miejsce, które faktycznie edytuje się przy każdej zmianie.
   `translateY(-50%)` to procent WŁASNEJ wysokości elementu,
   więc automatycznie równa się wysokości jednej kopii (obie kopie
   identyczne = ta sama wysokość), stąd zero widocznego "skoku" na złączeniu
   bez liczenia pikseli na sztywno. `.terminal__body` ma stałą wysokość
   (`260px`) + `overflow: hidden` — okno pokazuje tylko fragment treści,
   jak prawdziwy terminal. Druga kopia treści ma `aria-hidden="true"` — ten
   sam wzorzec co druga, ukryta kopia `.trainings__list`, łącznie z
   identyczną regułą `prefers-reduced-motion` (`.terminal__code[aria-hidden="true"]
   { display: none; }`, zeruje animację `.terminal__scroll`). Cała figura
   ma dodatkowo `aria-hidden="true"` na wierzchu — panel nie niesie żadnej
   informacji ponad tekst już obecny w `.o-nas__text`, więc czytnik ekranu
   go całkiem pomija.

   **Fade na krawędziach** — pionowo: `.terminal__body::before`/`::after`,
   liniowy gradient do/z `#1A1A1A` na górnej/dolnej krawędzi (36px), żeby
   tekst nie wjeżdżał/wyjeżdżał ostro. Poziomo: `mask-image` na
   `.terminal__code` (fade ostatnich 24px szerokości) — bez tego długie
   linie (np. komunikat commita) ucinały się na sztywno na krawędzi panelu
   na wąskich telefonach (zmierzone i naprawione 22.09.2026, zanim trafiło
   na produkcję — linie krótsze niż szerokość panelu wyglądają bez zmian,
   maska blaknie tylko puste tło za nimi).
5. Portfolio — karty realizacji (na start: Marta Dominikowska → marta-strona-trener.netlify.app)
6. Artykuły (podgląd) — dawniej tu była sekcja „Kontakt (skrót)” (CTA „Umów
   konsultację” + telefon 535 721 592); usunięta i zastąpiona podglądem
   artykułów, ten sam markup co lista na `artykuly.html` (`.artykuly__grid`
   + `.artykul-card`, karty obok siebie na desktopie dzięki `auto-fit` —
   patrz sekcja `artykuly.html` niżej) + link „Zobacz wszystkie artykuły” →
   `artykuly.html`. **Zasada (poprawiona 22.09.2026, patrz historia niżej):**
   podgląd pokazuje zawsze 3 **najnowsze** artykuły, w kolejności od
   najnowszego — obecnie `jakie-zdjecia-tresci-przygotowac` (19.09),
   `instagram-czy-strona` (16.09), `jak-zdobyc-klientow-bez-reklam` (15.09).
   Przy dodawaniu kolejnego artykułu: dopisz jego kartę na samej górze tej
   listy i usuń najstarszą z trzech obecnych, żeby podgląd zostawał krótki
   (3 karty) i zawsze aktualny — pełna, rosnąca lista zostaje wyłącznie na
   `artykuly.html`. **Historia:** między 16.09 a 22.09.2026 obowiązywała
   odwrotna, celowa zasada — podgląd pokazywał 3 *najstarsze* artykuły i
   świadomie NIE aktualizował się o nowe, żeby uniknąć kopiowania przy
   każdym dodaniu. Klient poprosił wprost o odwrócenie tego na "od
   najnowszego" — nie licz więc, że któraś z tych dwóch wersji reguły jest
   trwalsza od drugiej; trzymaj się tej aktualnej. To był też jedyny
   widoczny numer telefonu na stronie głównej poza nav/hero CTA — sam numer
   nigdzie indziej na `index.html` się teraz nie pojawia (formularz na
   `kontakt.html` nadal go pokazuje jako fallback błędu wysyłki).
7. Atuty (`.atuty`) — pasek 4 punktów (Bezpłatna konsultacja / Cała Polska, zdalnie /
   2 rundy poprawek w cenie [historyczne, od 27.11.2026 jedna runda] / Trenerzy, instruktorzy, coache), bez panelu, akcent
   punktowo tylko na pierwszej ikonie.
8. CTA (domykające, `.cta-closing`) — „Gotowy zacząć?” + krótki podtekst +
   ten sam `.btn.btn--primary` co w hero/nav, wyśrodkowane, bez panelu (Flat
   Canvas Rule) i bez nowych efektów wizualnych. Dodane po `/impeccable
   critique`, która złapała naruszenie peak-end rule — strona kończyła się
   najsilniejszym blokiem zaufania (Atuty) i wpadała prosto w ciemną stopkę
   bez żadnego wezwania do działania.
9. Footer — rząd skrótów „O nas” / „Proces tworzenia strony” / „FAQ” /
   „Artykuły” / „Opinie” / „Kontakt” / „Polityka prywatności” (`.footer__links`,
   7 linków), pod nim logo + copyright. Ten sam footer (z tymi samymi 7
   linkami) na wszystkich stronach.

**`faq.html`** — najczęściej zadawane pytania, wydzielone z `index.html` na osobną
podstronę (dawniej sekcja `#faq` na stronie głównej). Kompaktowy hero + ten sam
akordeon `<details>`/`<summary>` (bez JS) co wcześniej + CTA „Umów konsultację” +
link „Wróć na stronę główną”. Wejście: „FAQ” w nav i w stopce (obie → `faq.html`).

**`artykuly.html`** — lista artykułów. Kompaktowy hero + `.artykuly__grid` —
`repeat(auto-fit, minmax(280px, 1fr))`, **nie** `auto-fill`/px-owy max jak
portfolio: puste tory zapadają się zamiast zostawiać widoczną dziurę, a
realne karty rozciągają się i wypełniają wiersz (2 karty → ~508px każda;
od 3 w górę mieszczą się obok siebie po ~331px, bez zmiany layoutu). Karty
`.artykul-card` (data, tytuł-link, **cały lead to teraz link** kończący się
inline strzałką w prawo — **nie** ikoną „otwiera w nowej karcie” z
portfolio, bo to nawigacja wewnętrzna). Żadnego osobnego „Czytaj dalej” —
usunięte świadomie, żeby przy kilku kartach obok siebie nie mnożyć
elementów; sam teaser niesie akcję (Leaf Green na hover), celowo nie jako
wypełniony `.btn` (3 zielone przyciski naraz łamałyby oszczędność akcentu).
Cała karta klikalna (`::after` na tytule + osobny, realny link na leadzie,
`z-index:1` żeby wygrać z `::after`), bez zagnieżdżania linków. Cień/
uniesienie tylko na hover/focus — karta w spoczynku jest płaska jak
`.krok`, zgodnie z „The Lift-Means-Interactive Rule” (cień w spoczynku jest
zastrzeżony dla portfolio). Wejście: „Artykuły” w nav i w stopce (wszystkie
strony), między FAQ a Kontakt. Osiem artykułów obecnie (najnowszy:
„Pracujesz w siłowni sieciowej? Po co Ci własna strona, skoro siłownia
daje klientów”, 04.10.2026, `trener-w-silowni-sieciowej.html` — treść
zawiera też krótką listę (`<ul><li>`, ten sam wzorzec co
`polityka-prywatnosci.html`) — pierwszy artykuł z listą zamiast samych
akapitów, bo źródłowy tekst już był sformatowany jako lista, nie
wymyślona przy konwersji. Opublikowany najpierw bez zdjęcia w tle
nagłówka (klient nie dostarczył grafiki od razu), zdjęcie
(`tlodoartykulu8.jpg`, trenerka z klientką na siłowni sieciowej)
doszło tego samego dnia — **pierwszy przypadek, gdzie klient dostarczył
zdjęcie ostre, nierozmyte**, w odróżnieniu od wszystkich poprzednich
(zawsze już rozmyte od klienta). Rozmycie dodane tu po raz pierwszy
ręcznie: Pillow `ImageFilter.GaussianBlur(radius=20)`, zastosowany PO
zmniejszeniu do docelowych 1600x900, nie na pełnej rozdzielczości źródła
(promień dobrany pod docelowy rozmiar, nie pod oryginał — inaczej ten sam
promień dałby inny efekt po skalowaniu). Kontrast ze scrimem 0.65 daje
5.92:1, nad wymagane 4.5:1, bez przyciemniania. Jeśli kolejny klient
dostarczy ostre zdjęcie zamiast rozmytego: ten sam przepis (resize do
1600x900 → `GaussianBlur(radius=20)` → eksport), nie promień dobrany
na oko przy pełnej rozdzielczości. Poprzedni najnowszy: „Strona czy Booksy? Co
lepiej sprawdzi się u trenera personalnego”, 01.10.2026,
`strona-czy-booksy.html` — opublikowany najpierw bez zdjęcia w tle
nagłówka (klient nie dostarczył grafiki od razu), zdjęcie
(`tlodoartykulu67.png`, zamazane drewniane klocki z napisem „WEBSITE” na
tle zieleni i kwiatu) doszło tego samego dnia tym samym workflow co
pozostałe artykuły, patrz „Opcjonalne zdjęcie w tle nagłówka” niżej.
Kontrast sprawdzony jak zawsze piksel po pikselu (99. percentyl jasności,
nie pojedynczy odstający piksel): ze scrimem 0.65 od razu 6.16:1, nad
wymagane 4.5:1, bez przyciemniania. Wcześniejszy: „Trening online:
dlaczego strona internetowa jest ważniejsza niż kiedykolwiek”,
23.09.2026, `trening-online-strona.html` — zdjęcie od razu w komplecie,
`tlodoartykulu6.png`, biurko z rozmytą infografiką/wykresami (dostarczone
od klienta już rozmyte, bez potrzeby dodatkowej obróbki Pillow poza
standardową konwersją). Kontrast ze scrimem 0.65 od razu 5.12:1, nad
wymagane 4.5:1, bez przyciemniania. Wcześniejszy: „Jakie zdjęcia i treści przygotować
przed zamówieniem strony”, 19.09.2026, `jakie-zdjecia-tresci-przygotowac.html`
— zdjęcie od razu w komplecie, `tlodoartykulu5.png`, rozmyta siłownia.
Oryginał miał czysto białą plamę światła dającą tylko 4.88:1 ze scrimem
0.65, cienki margines nad wymagane 4.5:1, więc jasność zdjęcia obniżona
o 15% (Pillow `ImageEnhance.Brightness`) przed eksportem do JPEG/WebP,
kontrast po korekcie 5.99:1. Wcześniejszy: „Instagram czy własna strona
internetowa? Co bardziej buduje zaufanie klienta”, 16.09.2026, początkowo
bez zdjęcia w tle nagłówka, bo klient nie dostarczył grafiki od razu;
zdjęcie (`tlodoartykulu4.png`, rozmyty telefon z ikonami Instagrama/social
mediów na czarnym tle) doszło 17.09.2026 tym samym workflow co pozostałe
artykuły, patrz „Opcjonalne zdjęcie w tle nagłówka” niżej, teraz też
`.hero--cover`) + komentarz
`<!-- TODO: kolejne artykuły -->`
pokazujący gdzie kopiować kolejne karty. Poniżej 480px karta jest wyraźnie ciaśniejsza
(mniejszy padding/odstępy/font nagłówka, lead przycięty do 3 linii przez
`-webkit-line-clamp`) — pojedyncza karta potrafiła zająć do ~37% wysokości
ekranu telefonu 390px, przez co nic nie sugerowało, że pod spodem jest więcej
artykułów; od 480px w górę wraca pełny, nieprzycięty rozmiar (patrz DESIGN.md,
sekcja Article card, po pełne wartości).

**Telefon do 768px (15.10.2026), blok na końcu `style.css`, desktop bez
zmian.** Strona główna na 390px: 4851px (było 7573px). Sekcje ok. 56px
odstępu, hero z dwoma przyciskami na pełną szerokość (drugi "Zobacz
cennik" -> #cennik, tylko telefon), "O mnie" 2 akapity + "Czytaj dalej"
(`.o-nas__reszta`, aria-expanded), cennik jako poziomy pasek ze
scroll-snap (start na "Trener", kropki `.cennik__kropki` z JS), artykuły
jako lista z miniaturą 96x96 (3 najnowsze, przycisk "Wszystkie
artykuły"), reveal 200ms bez kaskady i z rootMargin 15%. Dopisek
`.cennik__vat` "Ceny netto, do faktury doliczany jest VAT 23%." pod
cennikiem na głównej, też na desktopie. Teksty na telefonie min. 14px,
cele dotyku min. 44px. Elementy tylko-telefon (`.hero__cennik`,
`.o-nas__czytaj`, `.cennik__kropki`, `.artykuly__wszystkie`) mają bazowe
`display: none`, bo JS zdejmuje im `hidden`.

**Karty z okładkami (15.10.2026, nadpisuje opis kart wyżej).** Karta =
kwadratowa okładka `images/artykuly/<slug>.webp` (1200x1200, `loading="lazy"`,
width/height ustawione) z pigułkami kategorii (`.artykul-card__tags`, zieleń
`--accent` z kremowym tekstem) w lewym górnym rogu, pod nią tytuł i
`<time>` + „· N min czytania” (słowa w `.artykul__body` do „Zobacz też”,
200 słów/min, w górę). Bez leadu. Siatka: 1 kolumna, od 700px 2 kolumny.
Strona główna pokazuje teraz **4** najnowsze (2 pełne rzędy), nie 3.
Każdy artykuł ma pod hero `.artykul__cover` z `<slug>-og.jpg`/`-og.webp`
(1200x630), a og:image/twitter:image wskazują na `-og.jpg`; JSON-LD
`image` to tablica [og.jpg, kwadrat .webp, stare zdjęcie hero]. Źródła
okładek leżą w `iggrafiki/okladki-artykulow/` (poza repo), do repo trafiają
kopie w `images/artykuly/`. Nowy artykuł: skopiuj obie okładki, wygeneruj
`-og.webp` (Pillow, quality 80), dopisz kategorie i czas czytania.

**`artykuly/<slug>.html`** (np. `artykuly/jak-wyroznic-sie-jako-trener.html`) —
szablon pojedynczego artykułu, w podkatalogu `artykuly/` (stąd `../` przed
każdym odnośnikiem do stylu/skryptu/obrazów/innych stron w nav i stopce —
łatwo przeoczyć przy kopiowaniu szablonu). Nagłówek: kompaktowy hero z datą
publikacji (`.artykul__meta`) nad tytułem (h1). Treść w `.artykul__body` —
typografia jak `.polityka` (tryb „Read”): tekst ograniczony do ~65ch, h2/h3
dozwolone (bez pomijania poziomów), `<strong>` w Text Primary, listy ze
standardowym odstępem. Po treści opcjonalny `.artykul__cta` (ten sam wzorzec
co `.faq__cta`: akapit + `.btn.btn--primary` do `kontakt.html`) — nie każdy
artykuł musi go mieć, dodaj gdy treść naturalnie kończy się wezwaniem do
kontaktu. Link powrotny `.artykul__back` → `artykuly.html`. Cała ta kolumna
(nagłówek + treść + CTA + link powrotny) jest owinięta w `.artykul`,
wycentrowana (`max-width: 65ch; margin-inline: auto`) w szerszym
`.container` — **nie** przyklejona do lewej krawędzi, bo to na desktopie
zostawiało puste miejsce wyłącznie po prawej stronie (złapane i naprawione
już po opublikowaniu pierwszego artykułu).

**Linkowanie międzyartykułowe (od 17.09.2026, rozszerzone 19.09 i 23.09.2026).**
Każdy z sześciu artykułów ma: (1) co najmniej jeden link w treści `.artykul__body` do innego
artykułu, wstawiony tylko tam, gdzie zdanie się do tego już nadawało (bez
naginania treści na siłę), i (2) blok `.artykul__related` tuż przed
`.artykul__cta` — hairline `border-top`, pogrubiona etykieta „Zobacz też”
(Text Primary) + jeden link (Leaf Green). Styl linku w treści: `color:
var(--accent-strong)`, bez podkreślenia w spoczynku, podkreślenie tylko na
`:hover`/`:focus-visible` (`.artykul__body a`, `style.css`) — to zwykły
link tekstowy w zdaniu, **nie** link-przycisk jak `.artykul__back`/
`.card__link` (te dostają `translateY` + cień na hover, patrz „Popraw
animacje interakcji” wyżej; uniesienie pojedynczego słowa w środku akapitu
wyglądałoby na złamane). Obecna sieć linków (nieprzypadkowa, dopasowana
tematycznie): `jak-wyroznic-sie-jako-trener` ↔ `instagram-czy-strona`
(oba linkują do siebie nawzajem inline — ten sam motyw: profil wyglądający
tak samo jak tysiące innych trenerów), `ile-kosztuje-strona-dla-trenera` →
`jak-wyroznic-sie-jako-trener` (przy wzmiance o gotowym szablonie „takim
samym jak u innych”), `jak-zdobyc-klientow-bez-reklam` →
`instagram-czy-strona` (przy temacie profilu ginącego w przewijaniu).
Sekcje „Zobacz też” domykają graf tak, żeby każdy artykuł prowadził do co
najmniej jednego innego: `jak-wyroznic-sie-jako-trener` → `ile-kosztuje`,
`ile-kosztuje` → `jak-zdobyc-klientow-bez-reklam`, `jak-zdobyc-klientow-bez-reklam`
→ `jak-wyroznic-sie-jako-trener`, `instagram-czy-strona` →
`jak-zdobyc-klientow-bez-reklam`.

**Piąty artykuł (19.09.2026):** `ile-kosztuje-strona-dla-trenera` ↔
`jakie-zdjecia-tresci-przygotowac` — para dodana wzajemnie, ten sam wzorzec
co `jak-wyroznic-sie-jako-trener` ↔ `instagram-czy-strona`: `ile-kosztuje`
linkuje inline przy „Kto pisze treści” (dostarczenie gotowych tekstów
obniża cenę strony), nowy artykuł linkuje inline przy „Decyzja w sprawie
cen” z powrotem do `ile-kosztuje`. „Zobacz też” nowego artykułu →
`jak-wyroznic-sie-jako-trener` (temat „To, co Cię wyróżnia” pokrywa się
z całym tamtym artykułem).

**Szósty artykuł (23.09.2026):** `trening-online-strona` ↔
`instagram-czy-strona` — para dodana wzajemnie, ten sam wzorzec co
poprzednie pary: nowy artykuł linkuje inline przy „Dlaczego sam Instagram
tu nie wystarczy” z powrotem do `instagram-czy-strona`, a `instagram-czy-strona`
dostał nowe zdanie (nie nadpisujące istniejącej treści) w sekcji „Co to
znaczy w praktyce”, linkujące inline do `trening-online-strona` przy temacie
pracy wyłącznie zdalnej. Dodatkowy inline link nowego artykułu →
`jakie-zdjecia-tresci-przygotowac` (przy „Realne zdjęcia, nie stockowe
uśmiechy” — dokładnie ten sam checklist). „Zobacz też” nowego artykułu →
`jakie-zdjecia-tresci-przygotowac` (inny cel niż inline link do
`instagram-czy-strona`, zgodnie z zasadą niżej: te dwa linki celują w różne
artykuły, żeby budować szerszy graf, nie dublować jednego adresata).
Przy dodawaniu kolejnego (siódmego) artykułu: szukaj podobnych, realnych
zazębień tematycznych zamiast linkować mechanicznie do wszystkich naraz,
dodaj mu własną sekcję „Zobacz też”, i rozważ dodanie nowego zdania (nie
nadpisywanie istniejącego) w najbliżej powiązanym starszym artykule, jeśli
temat się realnie pokrywa — tak jak przy `instagram-czy-strona` wyżej.

**Siódmy artykuł (01.10.2026):** `strona-czy-booksy` — inline linki do
`jak-wyroznic-sie-jako-trener` (przy temacie wyróżniania się ceną) i do
`instagram-czy-strona` (przy temacie kierowania klientów z własnych
kanałów zamiast przez wyszukiwarkę aplikacji). „Zobacz też” → osobny,
trzeci cel: `ile-kosztuje-strona-dla-trenera` (inny niż oba linki inline,
zgodnie z zasadą o budowaniu szerszego grafu). `instagram-czy-strona`
dostał nowe zdanie (nie nadpisujące istniejącej treści) w sekcji
„Dlaczego to nie jest wybór jednego albo drugiego”, linkujące inline z
powrotem do `strona-czy-booksy` przy temacie aplikacji rezerwacyjnych.

**Ósmy artykuł (04.10.2026):** `trener-w-silowni-sieciowej` — inline
linki do `instagram-czy-strona` (przy wzmiance o przeglądaniu Instagrama
w poszukiwaniu trenera) i do `trening-online-strona` (przy temacie
prowadzenia podopiecznych online). „Zobacz też” → `jak-wyroznic-sie-jako-trener`
(trzeci, inny cel — ten artykuł i tamten dzielą mocny wspólny wątek:
nieodróżnianie się od innych trenerów w tym samym formacie/na tej samej
liście). `trening-online-strona` dostał nowe zdanie (nie nadpisujące
istniejącej treści) w pierwszym akapicie, linkujące inline z powrotem do
`trener-w-silowni-sieciowej` — oba artykuły opisują lustrzane strony tego
samego problemu (trener bez fizycznego miejsca kontra trener, który na
fizycznym miejscu polega za bardzo).

**Dziewiąty artykuł (11.10.2026):** `wizytowka-google-trener-personalny`,
tekst wklejony w czacie, zdjęcie `artykulzdjecie.png` (już rozmyte od
klienta, bez GaussianBlur; scrim 0.65 daje min. 6.36:1). Kroki zakładania
jako `<ol>`, wyliczenia jako `<ul>`. Inline link → `jak-zdobyc-klientow-bez-reklam`
(sekcja o opiniach, „nikt ich nie poprosił o opinię”), „Zobacz też” →
`trener-w-silowni-sieciowej`. Linki przychodzące (owinięte istniejące
fragmenty zdań, bez zmiany treści): z `trener-w-silowni-sieciowej` („Wpisuje
w Google…”) i z `jak-zdobyc-klientow-bez-reklam` (sekcja 5, „gdzie klient
sprawdza, kim jesteś”). CTA zostawione dosłownie w 1. os. l. poj.
(„Pokażę Ci”), bo klient zastrzegł brak zmian treści.

**Jedenasty artykuł (19.10.2026):** `strona-dla-dietetyka`, z
`artykul-strona-dla-dietetyka-DRAFT.md` (nagłówek pliku: title, opis, data,
tag Strona, 5 min, okładki w `images/artykuly/`). Pierwszy artykuł dla
dietetyków. Zdjęcie w tle `tlodoartykulu19.jpg` (ostre od klienta, kadr
16:9, 1600x900, lekki GaussianBlur 6 na prośbę „nie za mocno”), scrim 0.65
daje min. 5.70:1. Sekcja „Najczęstsze pytania” jako `<details>` +
dodatkowo `FAQPage` w JSON-LD. Linki w treści tylko z tekstu klienta
(cennik, szablony, kontakt), bez dopisywania nowych; „Zobacz też” →
`strona-czy-booksy`. Bez bloku `.artykul__cta`, bo podsumowanie już kończy
się linkiem do konsultacji, a tekstu nie wolno było zmieniać. Na głównej
wypadła karta „Strona czy Booksy”.

**Dwunasty artykuł (22.10.2026):** `strona-dla-studia-fitness`, z
`artykul-strona-dla-studia-fitness-DRAFT.md` (plik roboczy usunięty po
publikacji na prośbę klienta). Ten sam szablon co `strona-dla-dietetyka`:
FAQ jako `<details>` + `FAQPage`, `Article` + `BreadcrumbList`. Linki w
treści dokładnie jak w szkicu; „Zobacz też” → `strona-dla-dietetyka`.
Zdjęcie w tle: Pexels 18136885 (reformer w studiu pilatesu, bez logo
marki), źródło `tlodoartykulu-studio-fitness.jpg` w korzeniu, ten sam
blur co przy dietetyku (kadr 16:9, 1600x900, GaussianBlur 6), scrim 0.65
daje min. 4.90:1. `artykuly/pexels-alexy-almond-3758028.jpg` od klienta
okazał się identyczny (md5) z tłem dietetyka, więc go nie użyto. Na
głównej wypadła karta „Pracujesz w siłowni sieciowej?”.

**Porządki SEO po Search Console (10.10.2026).** `strona-czy-booksy` i
`trening-online-strona` mają teraz po 3 linki przychodzące w treści.
Booksy: z `instagram-czy-strona`, `ile-kosztuje-strona-dla-trenera` (przy
„kalendarzem do umawiania konsultacji”) i `trener-w-silowni-sieciowej`
(nowe zdanie o liście trenerów w aplikacji rezerwacyjnej). Trening online:
z `instagram-czy-strona`, `trener-w-silowni-sieciowej` i
`jakie-zdjecia-tresci-przygotowac` (przy „plan treningowy online”).
`strona-czy-booksy` dostał też treść, której nie ma w innych artykułach:
tabelę „Booksy kontra własna strona w skrócie” (`.artykul__table`, na
≤560px każdy wiersz układa się w blok z etykietami z `data-label`) i
sekcję „Najczęstsze pytania” (3 × `.faq__item`, ten sam akordeon co
`faq.html`). Wszystkie linki do strony głównej prowadzą na `/` (i
`/#o-nas`, `/#portfolio`), nie na `index.html`; `_redirects` ma 301
`/index.html → /` (bez pętli z regułą `/ /index.html 200`, sprawdzone w
`wrangler dev`). Nowe linki do strony głównej też pisz jako `/`.

**Workflow wklejania artykułu (obowiązuje dla każdego pliku, który zostanie
wskazany jako gotowy artykuł):** źródło to plik roboczy Markdown w korzeniu
repo (np. `artykul-<slug>-DRAFT.md`, wzorem `polityka-prywatnosci-DRAFT.md`)
— zostaje w repo jako referencja, ukryty w publicznych assetach przez
`.assetsignore` (`*.md`). Konwersja Markdown → HTML: `#` tytuł nie duplikuje
się w treści (już jest w hero jako h1), `##` → `<h2>` z zachowaną numeracją
w tekście nagłówka, akapity → `<p>`, `**pogrubienie**` → `<strong>`, cudzysłów
prosty `"..."` → typograficzny „...” (konwencja całej strony), zamykający
CTA-link w stylu `[tekst](/kontakt)` → prawdziwy `.btn.btn--primary` do
`../kontakt.html` w bloku `.artykul__cta` (nie zwykły link — to już
ugruntowany wzorzec CTA na stronie). `<meta name="description">` = ten sam
tekst zachęty, co na karcie listy/podglądu (jeśli już ustalony) — nie
wymyślać nowego. Pierwszy przykład: `jak-wyroznic-sie-jako-trener.html`,
z `artykul-jak-wyroznic-sie-DRAFT.md`.

Format pliku roboczego bywa też `.docx` zamiast `.md` (pierwszy raz przy
siódmym artykule, `artykul-strona-czy-booksy-DRAFT.docx`) — ten sam
workflow konwersji i ta sama zasada ukrycia działają bez zmian, bo
`.assetsignore` domyślnie chowa wszystko (`*`) i tylko jawnie odsłania
pliki strony, więc żadne rozszerzenie pliku roboczego nigdy nie trafia
do publicznych assetów bez osobnego wpisu w allowliście.

**Opcjonalne zdjęcie w tle nagłówka** — jeśli do artykułu dostarczone jest
zdjęcie (od razu lub później, jak przy `instagram-czy-strona.html`, patrz
wyżej): zoptymalizować do JPEG (`sips -Z 1600 -s format jpeg -s
formatOptions 78`, docelowo `images/artykul-<slug>-hero.jpg` — oryginał
może zostać w korzeniu repo jako źródło, bezpieczny bo poza allowlistą
`.assetsignore`) **i** wygenerować `.webp` obok (Pillow, `quality=80` —
ten sam schemat co reszta zdjęć, patrz „Obrazy — WebP z fallbackiem”
wyżej). Dodać klasę `.hero--cover` do `<section class="hero
hero--compact">` tej strony + dwuwarstwowy `style="background-image:
url('../images/....jpg'); background-image: image-set(url('../images/....webp')
type('image/webp'), url('../images/....jpg') type('image/jpeg'));"`
inline (obraz to treść per-artykuł, reszta stylu już czeka w
`style.css`) — ten sam wzorzec `image-set()` co przy tłach CSS gdzie
indziej (patrz „Tła CSS” wyżej), nie `<picture>` (to działa tylko dla
`<img>`). Nie kopiować CSS `.hero--cover` między stronami — to
współdzielona klasa, jeden artykuł = jedna linijka inline z URL-ami
zdjęcia. Sprawdzić kontrast tekstu piksel po pikselu (PIL, jak przy
poprzednich zdjęciach) — jeśli najciemniejszy scrim (0.65) i najjaśniejszy
realny fragment zdjęcia i tak dają >=4.5:1, nic nie trzeba dostrajać.

**`polityka-prywatnosci.html`** — **Żywa i podlinkowana** (stopka, wszystkie
strony — jako ostatni link, po Kontakt) — `noindex` usunięty (16.09.2026).
Treść wklejona z `polityka-prywatnosci-DRAFT.md` (sam plik roboczy zostaje w
repo, nie jest częścią strony), wszystkie TODO uzupełnione realnymi danymi:
administrator — Kacper Barczak (osoba fizyczna, bez zarejestrowanej
działalności gospodarczej); kontakt w sprawach ochrony danych —
`kontakt@fitpage.pl`; okres przechowywania — 12 miesięcy od ostatniego
kontaktu, przy zawartej współpracy zgodnie z przepisami podatkowymi;
odbiorca danych — Formspree, Inc. (USA), z wprost dopisaną wzmianką o
możliwym transferze danych poza EOG (pkt 3); data ostatniej aktualizacji —
16 września 2026. Klauzula RODO w `kontakt.html` (`.form__rodo`) uzupełniona
tymi samymi danymi i linkuje na końcu do tej strony po realne informacje
o odbiorcach danych — nie duplikuje ich w całości.

**`opinie.html`** — opinie klientów. **Żywa i podlinkowana** (nav + stopka,
wszystkie strony) — `noindex` usunięty. Odsłonięta świadomie zanim pojawiła
się pierwsza realna opinia (decyzja klienta: „odsłoń stronę teraz, opinię
dodam sam/sama później”), więc zbiorczy wskaźnik (`.opinie__summary`) jest
teraz **uczciwym stanem pustym**, nie placeholderem: 5 konturowych
(niewypełnionych) gwiazdek SVG + tekst „0 opinii”, bez żadnej liczbowej
średniej — pokazanie oceny bez ani jednej opinii za nią byłoby fikcyjną
statystyką (patrz DESIGN.md, „Named Rule — no invented statistics”).
`.opinie__grid` (ten sam wzorzec siatki co `.artykuly__grid` —
`auto-fit, minmax(280px, 1fr)`) z kartami `.opinia-card` (płaskie w
spoczynku, cień tylko na hover, jak `.artykul-card`/`.krok`) — **wciąż
celowo pusta**, zero przykładowych opinii w kodzie, tylko zakomentowany
szablon karty (wypełnione gwiazdki, realna treść/autor) do skopiowania przy
wklejaniu pierwszej prawdziwej opinii. Gdy pojawi się pierwsza opinia:
wklej kartę z szablonu **i** zamień pusty stan wskaźnika na wypełnione
gwiazdki + realną średnią (np. „5.0” + aria-label „Ocena 5 na 5 gwiazdek” +
„(1 opinia)”) — instrukcja zapisana wprost w komentarzu HTML nad tą sekcją.

**`kontakt.html`** — podstrona z briefem (wg standardu ze skilla: formularz na
osobnej podstronie, nie w modalu). Wszystkie CTA „Umów konsultację” (nav +
hero + sekcja kontakt na index) prowadzą tutaj.

**Pola (rozbudowane 18.09.2026, kolejność jak w formularzu):**
- Wymagane: imię i nazwisko, e-mail, telefon, **miasto/forma zajęć**
  (`miasto_forma_zajec`, nowe — krótki tekst, placeholder „np. Poznań,
  stacjonarnie i online”).
- Opcjonalne (każde z `<span class="form__optional">(opcjonalnie)</span>`
  w etykiecie, żeby nie było wątpliwości które pola można pominąć):
  specjalizacja, oferta/pakiety (obie textarea), **ceny na stronie**
  (`.form__radio-group`, 2 opcje: „Chcę pokazać konkretne ceny” / „Wolę
  „Zapytaj o wycenę””), co Cię wyróżnia (textarea), Instagram/Facebook
  (tekst), **styl strony** (`.form__radio-group`, 3 opcje: poważnie i
  eksperckie / swobodnie i przyjaźnie / coś pomiędzy), inspiracja (tekst,
  link do strony wzorcowej — placeholder krótki, „Link do strony”; pełne
  pytanie w `.form__hint` pod polem, nie w placeholderze — pierwsza wersja
  wpisywała tam całe zdanie, które się nie mieściło w jednolinijkowym
  polu i wizualnie ucinało, poprawione 18.09.2026 tym samym wzorcem co
  „Twoja wizja strony” niżej).
- **„Twoja wizja strony”** (textarea, na samym końcu, tuż przed RODO) —
  była jedynym wymaganym polem opisowym, teraz **opcjonalna**, przemianowana
  w treści placeholdera na ogólne „dowolne uwagi, które nie zmieściły się w
  polach powyżej” (stare pytania z placeholdera — specjalizacja, oferta,
  linki-inspiracje — mają już własne, dedykowane pola, więc zostawienie
  starego tekstu dublowałoby je).

**Dyscyplina (10.11.2026)** — krok 2, nad „Specjalizacją”, wymagane,
max 5. Bez JS: `<input name="dyscyplina" list>` + `<datalist>` (opcje z
`data-emoji`, to jedyne źródło listy). Z JS (`script.js` 6b): combobox ARIA
(listbox, `aria-activedescendant`, filtr bez wielkości liter i polskich
znaków), chipy z przyciskiem „Usuń: nazwa”, „✏️ Inna: …” tylko gdy nic nie
pasuje, ukryte `name="dyscyplina"` (nazwy bez emotek, po przecinku).
Walidacja przez `setCustomValidity` na widocznym polu, komunikat w
`fieldMessages.dyscyplina`. Pole jest też w `BRIEF_SECTIONS` w
`src/worker.js`. Style `.dyscyplina__*`. `style.css?v=23`, `script.js?v=8`.

`.form__radio-group` — wzorzec dla grupy radio z tekstowymi opcjami (nie
ocena gwiazdkowa jak `.form__rating-group`). Pierwsza wersja (17.09.2026)
używała widocznego natywnego radio + `accent-color`; **zmienione
18.09.2026** na dokładnie tę samą animację zaznaczenia co `.form__consent`
(zgody) — natywny input ukryty (`opacity:0`), rysowany `.form__radio-dot`
(`border-radius: 50%` zamiast kwadratu, wypełniona kropka SVG zamiast
ptaszka), ten sam, współdzielony keyframe `consent-pop` (skala
1 → 1.22 → 0.94 → 1) na `:checked`, ta sama transition na
background-color/border-color/background-size. Cel dotyku 44px zostaje na
`<label>` (`min-height: 44px`, `align-items: center` — inaczej niż
`.form__consent`, które pod `align-items: start` polega na tym, że tekst
zgody i tak zwykle zawija się na >1 linię; tu opcje są jednolinijkowe,
więc bez jawnego `min-height` rząd byłby węższy niż 44px). Oba pola radio
są opcjonalne, więc bez `required`/ikonki błędu — `script.js` i tak ich
nie zbiera do walidacji (selektor `formFields` łapie `.form__row
input/textarea` i `[required]` warianty konsentu/oceny, nie
`.form__radio-group`).

Klauzula RODO: opis zbieranych danych celowo ogólny („dane kontaktowe oraz
informacje o Twojej działalności i wizji strony”), nie wymienia już pól
z nazwy — przy 11 polach dosłowna lista szybko się dezaktualizuje przy
każdej kolejnej zmianie formularza.

Wysyłka: **Formspree** (`action="https://formspree.io/f/moeqzapr"`,
`method="post"`) — wybrane, bo hosting to Cloudflare Pages/Workers, gdzie
Netlify Forms (poprzednie podłączenie) nic nie dostarczało. Pola: ukryty
`_subject` (temat maila z powiadomieniem), ukryty `_next` (pełny adres
`https://fitpage.pl/dziekujemy.html` — **musi** być pełnym URL-em, bo
Formspree przekierowuje ze swojej domeny; zaktualizowane z
`fitpage.kacperbarczak11.workers.dev` na `fitpage.pl` 17.09.2026, po
potwierdzeniu że domena już żyje), honeypot `_gotcha`
(Formspree po cichu odrzuca zgłoszenia z wypełnionym tym polem). Pole
`name="email"` jest automatycznie wykrywane przez Formspree jako adres
zwrotny (reply-to) — bez potrzeby `_replyto`. Bez JS formularz działa
natywnym POST-em wprost na Formspree, które po sukcesie przekierowuje na
`_next`; z JS — walidacja per-pole (komunikaty + `aria-invalid`/
`aria-describedby`), potem `fetch(form.action, { method: form.method, body:
new FormData(form), headers: { Accept: 'application/json' } })` z inline
potwierdzeniem, bez przeładowania (surowy `FormData` jako body, żeby
przeglądarka sama ustawiła multipart boundary — bez ręcznego urlencode).

Utwardzone (harden): fetch ma 15 s limit czasu przez `AbortController` (bez
tego, przy złej sieci albo martwym endpoincie, żądanie wisiałoby bez końca
z zablokowanym przyciskiem); przy odpowiedzi z błędem JS próbuje odczytać
JSON zwrócony przez Formspree (`errors[].message` / `error`) i pokazać
konkretniejszy komunikat zamiast zawsze tego samego ogólnego; przekroczenie
czasu ma osobny komunikat („wysyłka trwa zbyt długo”). Każdy wariant błędu
i tak kończy się podpowiedzią telefonu (535 721 592). Pola `imię i nazwisko`
(100), `e-mail` (254, wg RFC 5321), `telefon` (20) i `wizja` (4000) mają
`maxlength`, żeby ekstremalnie długi input nie trafiał bez ograniczeń do
Formspree/maila. Darmowy plan Formspree: limit 50 zgłoszeń/miesiąc — do
rozważenia przy realnym ruchu. **Uwaga:** ten limit bywa liczony per
konto, nie per formularz — jeśli tak, to `kontakt.html` i
`opinie-dodaj.html` (osobny formularz `mwlkdyvb`, ale to samo konto)
dzielą wspólną pulę 50/miesiąc; do zweryfikowania wprost w panelu
Formspree, jeśli ruch na obu formularzach zacznie rosnąć.

**Uwaga historyczna:** wcześniej rozważane MailChannels (darmowa wysyłka
maili z Cloudflare Workers) — ta integracja została zamknięta przez
MailChannels w sierpniu 2024, więc nie jest już opcją.

**`dziekujemy.html`** — strona potwierdzenia po wysłaniu briefu (cel `action`
formularza na `kontakt.html`, no-JS fallback). `<meta name=”robots” content=”noindex”>`,
bez wpisu w nav/stopce — trafia się tam tylko po submit.

**`opinie-dodaj.html`** — osobny, krótszy formularz do zbierania realnych opinii
od klientów, ten sam wzorzec co `kontakt.html`/`polityka-prywatnosci.html`:
`<meta name="robots" content="noindex">`, **celowo niepodlinkowana** z
nav/stopki — dostęp tylko przez bezpośredni link wysyłany klientom
indywidualnie po zakończeniu projektu (nie trafia tam nikt z ruchu
organicznego). Pola: imię i nazwisko, ocena w gwiazdkach (`.form__rating`,
5 natywnych radio-buttonów `name="ocena"`, wymagane), treść opinii
(textarea, wymagane), specjalizacja/kontekst współpracy (opcjonalnie), zgoda
na publikację imienia i nazwiska wraz z treścią opinii (`.form__consent`,
wymagana) + klauzula RODO (`.form__rodo`, te same placeholdery co w
`kontakt.html` — TODO przed wysyłką linku klientom). **Osobny formularz
Formspree** (`action="https://formspree.io/f/mwlkdyvb"`) — inny niż
`kontakt.html` (`moeqzapr`), żeby zgłoszenia opinii nie mieszały się w
jednej skrzynce z briefami nowych zapytań. `_next` → `dziekujemy-opinia.html`
(dedykowana, uogólniona strona potwierdzenia — treść `dziekujemy.html` mówi
wprost o "briefie", więc nie nadawała się do przekierowania po wysłaniu opinii).

**Ocena w gwiazdkach (`.form__rating`)** — klasyczna, czysto CSS-owa sztuczka:
DOM w kolejności odwróconej (5,4,3,2,1) + `flex-direction: row-reverse`
przywraca wizualny porządek 1→5, a `~` (ogólny selektor rodzeństwa) od
zaznaczonej/najechanej gwiazdki poprawnie zapala też wszystkie "niższe".
Natywne radio są wizualnie ukryte (ten sam wzorzec „visually hidden” co
`.form__consent > input`), ale zostają w drzewie dostępności i w tab-order —
w pełni obsługiwane z klawiatury. Każda etykieta to `44×44px` cel dotyku
(WCAG 2.5.5/2.5.8, ten sam próg co `.nav__toggle`) z ikoną SVG w środku (ten
sam kształt gwiazdki co na `opinie.html`), nie glif Unicode. **Uwaga
implementacyjna:** atrybut `required` musi być na **każdym** z 5 radio, nie
tylko na jednym (mimo że HTML5 semantycznie uznaje grupę za wymaganą już przy
jednym) — inaczej JS-owy selektor pól do walidacji (`input[required]`)
łapie tylko ten jeden input, więc tylko on dostaje listener `change`, i
kliknięcie innej gwiazdki nie czyści błędu na żywo (złapane i naprawione
przy budowie tej strony, zweryfikowane w przeglądarce).

**`opinie-dodaj.html` a `script.js`** — jeden współdzielony handler formularzy
obsługuje teraz oba formularze strony (`kontakt.html` = brief, `opinie-dodaj.html`
= opinia), bo każda podstrona ładuje tylko jeden `.form` naraz. `data-form`
na `<form>` (`"brief"` / `"opinia"`) wybiera tylko treść komunikatu
sukcesu/błędu (`formSuccessMessages`/`formGenericErrorMessages` w
`script.js`), cała reszta mechaniki — 15s timeout, parsowanie błędu JSON z
Formspree, walidacja per-pole, `maxlength` — jest w pełni wspólna. Błąd pola
z grupy radio jest przypisywany po `name`, nie po `id` (grupa nie ma
wspólnego id) — `errorIdFor()` w `script.js` rozróżnia oba przypadki.

**`dziekujemy-opinia.html`** — dedykowana strona potwierdzenia dla
`opinie-dodaj.html` (cel `_next`, no-JS fallback), analogiczna do
`dziekujemy.html` ale z treścią neutralną wobec opinii, nie briefu.
`<meta name="robots" content="noindex">`, bez wpisu w nav/stopce.

**`proces.html`** (przebudowana 20.10.2026) — „Jak powstaje Twoja strona”.
Nagłówek `.hero--cover.hero--proces`: rozmyty kolaż miniatur szablonów
(`images/proces-hero*.webp/jpg`, 800 i 1600px, z preload) pod zieloną
warstwą 0.78 (min. 5.7:1). Oś czasu `.os` / `.etap` z 5 etapami (od
27.11.2026: Rozmowa i wycena, Zaliczka i brief, Podgląd strony, Jedna runda
poprawek, Publikacja; czas, „Co robię ja”, „Co robisz Ty”), na telefonie
pionowa, od 900px naprzemienna wokół linii na środku. Sekcja „Co musisz
przygotować” (cennik, 3-6 opinii, zdjęcia w oryginalnej jakości, domena; lista
z hairline'ami) i CTA
`.cta-closing` z przyciskami do kontaktu i cennika. Te same 5 etapów w
pasku „Jak pracuję” na stronie głównej. Wejście: „Proces” w nav i stopce.

**Harmonogram współpracy (od 27.11.2026, jedno źródło prawdy).** Podgląd
strony: Start i Trener w 7 dni, Online w 14 dni, zawsze od dnia, w którym
brief jest kompletny. Potem 7 dni na jedną listę poprawek przez formularz
(brak odpowiedzi = akceptacja), potem do 7 dni na wdrożenie i publikację.
Łącznie Start/Trener do 21 dni, Online do 28. Płatność 50% zaliczki na
start (po niej klient dostaje brief), 50% przed publikacją. Teksty piszę ja
z odpowiedzi w briefie, ale zdjęcia i cennik muszą być w briefie przed
startem. Te terminy powtarzają się w: `proces.html` (oś + hero + meta),
`cennik.html` (karty, FAQ, JSON-LD Offer), `faq.html`, `index.html` (pasek
„Jak pracuję”, karty cennika, CTA „Zaczynamy?”), podstronach ofertowych
(„Co dostajesz”, skrót procesu, FAQ), FAQ artykułów `strona-dla-dietetyka`
i `strona-dla-studia-fitness`, `jakie-zdjecia-tresci-przygotowac` i
`llms.txt`. Zmiana terminów = zmiana we wszystkich tych miejscach.

**`szablony.html` (od 19.10.2026)** — „Wybierz styl swojej strony”, 5 kart (piąta od 20.11.2026)
(miniatura WebP/JPG z `images/szablony/<slug>-400|800`, nazwa, opis,
„Podgląd” i „Chcę w tym stylu” → `kontakt.html?styl=<slug>`). „Podgląd”
to link do szablonu; z JS otwiera `<dialog class="podglad">` z iframe,
przełącznikiem Telefon (390px) / Komputer (1440px, skalowane), Esc/X/klik
w tło, pętla Tab (strażnik za iframe), fokus wraca na przycisk (script.js,
ostatnia sekcja). Szablony w `szablony/` (mocny = Atlas, jasny = Lumi,
dynamiczny = Puls, minimalny = Rytm, naturalny = Nurt): samodzielne pliki z CSS w środku,
`noindex`, linki `href="#"` blokowane skryptem, cienki pasek
„Przykładowy projekt FitPage · marka fikcyjna” na samej górze, w zwykłym
przepływie (nie fixed, jedna linia od 360px), w kolorach szablonu. Każdy
szablon ma inny nagłówek hero, a opisy na `szablony.html` mówią o
charakterze stylu, bez zawodów i dyscyplin. Fonty w `szablony/fonty/` (Oswald,
Nunito, Archivo, Cormorant Garamond, Newsreader, Hanken Grotesk; fontTools:
Latin + Latin Ext-A, przycięte osie, licencje OFL obok). Miniatury = zrzut 1440x900 z
headless Chrome, bez plakietki. Zmiana szablonu = nowy zrzut miniatury.
Na `index.html` pasek „Zobacz przykładowe style” po „Co dostajesz” (na
telefonie przewijany w bok, ok. 280px) i link pod cennikiem (też na
`cennik.html`). Brief: pole `wybrany_styl` (select, domyślnie pusta opcja „Wybierz z
listy”, żeby pominięte pole nie udawało odpowiedzi), `?styl=` je ustawia
i dopisuje notkę w `.brief__pakiet`. Nagłówki szablonów mają
`font-size: min(vw, rem)`, żeby przy powiększonym tekście nie wychodziły
poza ekran; wyjątek szablonów od systemu opisany w DESIGN.md.
Link „Przykładowe style” w stopce wszystkich stron, wpis w sitemap.xml,
`_redirects`, `llms.txt`, `!szablony/**` w `.assetsignore`. Wersje plików:
`style.css?v=10`, `script.js?v=6` (stan z 19.10; obecnie `style.css?v=24`,
`script.js?v=9`).

**Piąty styl: Naturalny / Nurt (20.11.2026, `szablony/naturalny.html`).**
Zbudowany skillem taste-skill (design-taste-frontend) jako jeden samodzielny
plik, jak pozostałe (bez kitu skilla, decyzja klienta). Rozdanie: hero photo,
nav-split, footer-visit (dzielnica i godziny), close-type (słowo „Nurt” w
stopce), rytm surface-pairs, przyciski tonal, znak ring; moment
picture-develops w „Plan, który powstaje po rozmowie” (zdjęcie wywołuje się
raz, 1,6 s, nic przy reduced motion). Paleta: piasek `#EDE3D1`, powierzchnia
`#E2D5BD`, tekst `#2A2A1E`, ciemna oliwka `#4B5124` (przyciski, linki),
terakota `#8F4A2B` tylko w drobnych akcentach (numery, znak, etykieta), żeby
nie zlewała się z Lumi (`#B4503A` na przyciskach). Kroje: Newsreader
(statyczna instancja 400, opsz 48) + Hanken Grotesk 400–600. Tekst główny w
kolorze tekstu (min. 7:1), szary tylko na podpisy.
- **Zdjęcia** (`szablony/zdjecia/nurt-*`, WebP + JPG, tylko kadr, skala i
  kompresja): wyłącznie wolne licencje, bez rozpoznawalnych twarzy i bez
  cudzych logo, każde obejrzane w pełnym rozmiarze, amatorskie odrzucone.
  Pięć zdjęć z Wikimedia Commons, CC BY 2.0: tablica z planem (hero),
  dłoń na sztandze, dłoń w rękawiczce na maszynie (moment), dłonie przy
  krojeniu (kontakt), wszystkie Shixart1985; makro żeliwnego obciążenia
  (pas zdjęciowy, osobny pionowy kadr na telefon), JH Moyer. Lista z
  linkami do plików i licencji w zwijanej linii w stopce szablonu. Las
  świadomie odpadł (decyzja klienta: „Naturalny” to paleta i spokój, nie
  przyroda; odbiorcą są też trenerzy z siłowni).
- **Opinie** są przykładowe: nad sekcją widoczny napis „Przykładowe opinie”
  (oprócz paska „marka fikcyjna”), świadomy wyjątek od zasady skilla.
- **Kontakt** tylko `kontakt@nurt.example` w `mailto:` (na stronie napis
  „Napisz e-mail”), bez telefonu, adres to sama dzielnica (Poznań, Jeżyce),
  godziny przykładowe (`data-assumed`). Formularz niczego nie wysyła i mówi
  to po kliknięciu.
- **Pasek „marka fikcyjna”** to tu `<aside>` (landmark, axe `region`).
- **Integracja:** karta na `szablony.html` (miniatura
  `images/szablony/naturalny-400|800`, zrzut 1440x900 bez plakietki), opcja
  „Naturalny” w `wybrany_styl` na `kontakt.html`, `naturalny` w mapie `?styl=`
  w `script.js` (`script.js?v=9` na wszystkich stronach), opisy meta
  `szablony.html` i `llms.txt` mówią o pięciu stylach. Pasek stylów na
  `index.html` i miniatury na podstronach ofertowych nadal pokazują 4 style.
- **Bramka taste-skill:** `GATE: OPEN` (41 otwartych uwag po 3 rundach), 5
  wyjątków w `.taste-skill/waivers.json` (poza repo, `.taste-skill/` w
  `.gitignore`). Otwarte uwagi to głównie reguły pod kit skilla (sekcje
  liczone od górnej krawędzi bez paska „marka fikcyjna”, linie siatki kitu,
  sekcje dokładnie po jeden ekran także na telefonie).

## Paleta — motyw jasny
Świadomy wybór (nie domyślny jasny/ciemny wariant) — patrz `DESIGN.md`,
Creative North Star „The Morning Session”. Tło: płaski kremowy canvas
`--canvas #F7F3EA` na `body`/`html`, bez gradientu. Akcent: głęboka zieleń
butelkowa `--accent #1F3D2B` (hover `--accent-strong #2C6B47`) — używana
punktowo (guzik, linki, focus, numery kroków), nigdy jako duże wypełnienie.
Tekst na akcencie: jasny `--on-accent #FBF8F0` (odwrotność starego `--ink` —
akcent jest teraz ciemny, więc tekst na nim musi być jasny). Tekst ciemny
`--text #202821`, pomocniczy `--muted #52594F`. Błąd `--error #A13333`
(pogłębiony względem generycznego czerwonego — na jasnym tle płytszy
czerwony spada poniżej WCAG AA).

Sekcje nie mają własnego tła/obramowania/panelu — treść siedzi bezpośrednio
na canvasie, odstępy tylko przez padding. Jedyna świadomie ciemna
powierzchnia: stopka (`#16211B`, „Pine Black”) — linki w niej używają
`--on-accent`, bo `--accent-strong` traci tam kontrast. Nagłówki H1/H2 oraz
tekst hero/O nas/Kontakt mają subtelną, zazielenioną poświatę
(`text-shadow`, `rgba(31,45,36,.14)`). Zmienne w `:root` w `style.css`.

## Animacje przy scrollu
Scaffolding gotowy: klasa `.reveal` w HTML + współdzielony `IntersectionObserver`
w `script.js` dodający `.widoczna`, ze staggered `transitionDelay` dla rodzeństwa.
Bez JS treść jest normalnie widoczna (gate klasą `.js`). Respektuje
`prefers-reduced-motion`. Aby animować nowy element — dodaj mu klasę `.reveal`.

**Uogólniony fix wyścigu IO (wcześniej: tylko hero).** Element `.reveal`,
który jest w widocznym obszarze już przy pierwszym renderze, jest wykrywany
przez `getBoundingClientRect()` na starcie skryptu (nie przez `.closest('.hero')`)
i odsłaniany przez podwójny `requestAnimationFrame`, z pominięciem
`IntersectionObserver` — inaczej jego callback odpala się niemal natychmiast,
zanim przeglądarka zdąży wymalować stan `opacity:0`, i element zostaje trwale
niewidoczny (opacity utyka na 0) mimo dodanej klasy `.widoczna`. Wykryte przy
budowie `artykuly.html`: krótka podstrona z jednym kartą artykułu mieści całą
treść nad zakładką, więc karta (poza `.hero`) łapała dokładnie ten sam wyścig,
którego pierwotny fix (ograniczony do `.hero`) nie pokrywał. Konsekwencja na
przyszłość: każda krótka podstrona, gdzie `.reveal` spoza hero może się
zmieścić w pierwszym widoku bez scrollowania, jest już bezpieczna — nie trzeba
tego ręcznie wyłapywać per-sekcja.

**Znany artefakt skanera (`impeccable detect <URL>`):** below-fold elementy
`.reveal` (np. `.faq__item`, `.krok__more`) bywają złapane przez headless
render w trakcie przejścia `opacity`, zanim `IntersectionObserver` je odsłoni
— skaner raportuje wtedy `low-contrast` z bardzo niskim „pixel contrast" na
snippetach opisanych jako „opacity stack". To nie jest realny błąd: policzone
ręcznie kontrasty rzeczywistych par kolorów (`--muted` na canvasie 6.54:1,
`--accent-strong` 5.74:1) mają zapas ponad wymagane WCAG AA 4.5:1. Sankcjonowany
wyjątek (`low-contrast` → `*` → `faq.html`/`proces.html`) jest już w
`.impeccable/config.json`. Jeśli finding wróci na kolejnej stronie z tym samym
below-fold `.reveal`-em i podpisem „opacity stack" — to ten sam artefakt, nie
nowy defekt; dodaj analogiczny ignore zamiast zmieniać tokeny kolorów.

## Stopka na samym dole (sticky footer)
`body` ma teraz `display: flex; flex-direction: column;` + `main { flex: 1 0
auto; }` — `.splash` (`position:fixed`) i `.nav` (`position:sticky`) nie są
tym dotknięte (fixed w ogóle wypada z flow, sticky zostaje normalnym
elementem flex). Bez tego `min-height:100vh` na samym `body` rozciągał tylko
sam element, ale stopka i tak kończyła się tam, gdzie kończyła się treść —
na krótkich stronach (np. `artykuly.html`, `opinie.html`, `dziekujemy.html`)
na wysokim ekranie zostawiało to puste, kremowe pole pod ciemną stopką
zamiast stopki na samym dole. Zmierzone i odtworzone w przeglądarce (symulacja
wysokiego viewportu przez iframe — realny `resize_window` w tym środowisku
nie działa niezawodnie, patrz notatka w pamięci sesji): przy 1300px wysokości
i krótkiej treści `artykuly.html` zostawiało 244px pustki pod stopką; po
poprawce 0px na każdej sprawdzonej stronie (krótkiej i długiej), bez zmiany
zachowania stron, gdzie treść i tak przekracza wysokość ekranu.

## Dostępność
Domknięte pozostałe punkty z pierwszego audytu Impeccable:

- **Pierścień focusa** — globalna reguła `a:focus-visible, button:focus-visible,
  summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`
  (góra `style.css`, sekcja Podstawy) pokrywa linki (nav, stopka, portfolio),
  `.btn`, `.nav__toggle` i wszystkie `<summary>` (FAQ, Proces, RODO) — dotąd
  polegały na domyślnym obramowaniu przeglądarki, które przy resetach
  (`border:0`, `list-style:none`) bywa niewidoczne. Pola formularza i
  custom checkbox zgody mają własny, wcześniejszy focus-ring (sekcja `.form`) —
  bez zmian.
- **Błąd pola tylko kolorem (WCAG 1.4.1/3.3.1)** — oprócz zmiany `border-color`
  i tekstu w `.form__error`, nieprawidłowe pole tekstowe/textarea oraz
  niezaznaczony wymagany checkbox zgody dostają dodatkowo ikonkę (koło
  z wykrzyknikiem, SVG data-URI z kolorem `--error`/`--on-accent` wpisanym na
  sztywno — ten sam wzorzec co ptaszek w `.form__consent-box`).
- **`.nav__toggle`** — `44×44px` (było `40×40px`, WCAG 2.5.5/2.5.8), padding
  przeliczony tak, żeby ikona hamburgera zostawała tego samego wizualnego rozmiaru.

## Poprawki po audycie technicznym (30.11.2026)
Raport: `.impeccable/audit/2026-11-30T12-17-58Z__project.md` (15/20).
- **Skala pisma:** każdy `font-size` w `style.css` idzie przez token roli
  w `:root` (`--fs-xs` 0.8 · `--fs-sm` 0.9 · `--fs-body` 1 · `--fs-title`
  1.15 · `--fs-subhead` 1.35 · `--fs-headline-sm` 1.6 · `--fs-headline` 2rem
  + `--fs-display`/`--fs-lead`), zamiast 24 luźnych wartości. Nowy element:
  wybierz rolę, nie liczbę. Lokalne wartości tylko w ilustracjach (`.ui`,
  `.karta-ui`, `.telefon`), znaku słownym logo, emoji, splashu/intro i
  `.nav__cta` (0.85/0.875rem: o krok większy ściskał logo do 42px przy 390px).
  h2 w artykule to teraz `--fs-headline-sm` (było 1.3rem, za blisko h3).
- **Szerokość tekstu:** `--measure: 35rem` (~75 znaków) na `.artykul`,
  odpowiedziach FAQ, polityce, „O mnie” i leadach; `65ch` dawało ~88 znaków.
- **Logo:** `logo-fitpage.webp` i `logo-fitpage-cream.webp` przeskalowane
  do 256px (2× największego użycia, 125px w starym splashu): 72 KB → 23 KB
  razem. PNG zostały 596px (fallback i `logo` w JSON-LD). Wszystkie `<img>`
  logo mają `width`/`height` (44 nav, 56 splash, 125 stary splash, 64 intro).
- **Cele dotyku:** `.artykul__back a` i `.brief__back a` mają 44px na każdej
  szerokości (margin-top 28 → 18px, żeby tekst nie zjechał); linki w nav na
  desktopie mają niewidoczny `::after` 44px (10px w bok = pół `gap`);
  `summary` w `.form__rodo` ma 44px przez padding + ujemny margines.
- **Tokeny kolorów:** `--border-faint`, `--control-fill`, `--nav-scrim`,
  `--pine`, `--scrim` (tło dialogu podglądu ujednolicone z 0.6 na 0.65),
  `--shadow-cta`.
- **Wyjątki detektora** (`.impeccable/config.json`, z uzasadnieniem):
  `side-tab` w `style.css` (pasek otwartego FAQ, DESIGN.md), `cramped-padding`
  w 4 artykułach (`.faq__list`), `low-contrast` na obu podstronach ofertowych
  (makieta `.scena` z `aria-hidden`).
- **Kontrast makiet (podstrony ofertowe):** wszystkie 93 teksty w `.scena`/`.ui`
  mają min. 4.5:1 (zmierzone z opacity i warstwami tła). Nowe zmienne w
  `:root` sekcji ilustracji: `--talerz-zielen-ciemna #54794F` (awatar, start
  gradientu „po”), `--ui-wyszarzony #71756C` (zajęty termin, skreślone pole,
  zamiast `--muted` z opacity). Wyjątek `low-contrast` dla tych stron zdjęty.
- **Bloki w artykułach:** cytaty (`.artykul__body blockquote`) 20/24px,
  komórki `.artykul__table` 12px w pionie (skala DESIGN.md). Lista FAQ
  w artykułach nie jest ciasna (tekst 24px pod linią) — wyjątek detektora.
- DESIGN.md: tokeny pisma i wyjątki zaokrągleń w front matter; PRODUCT.md:
  pięć szablonów i jedna runda poprawek. `style.css?v=29`.

**Artykuł `rodo-na-stronie-trenera` (05.12.2026).** Ze szkicu
`_szkice/rodo-na-stronie-trenera.md` (folder `_szkice/` poza repo). Tło nagłówka
z `_szkice/tlodoartykulu-rodo.jpg` (już rozmyte od klienta): hero 1600x900
JPEG + WebP, scrim 0.65 daje min. 6.54:1. Kwadratowa okładka karty i OG
(1200x630) wycięte z tego samego zdjęcia, bo osobnej ilustracji nie było.
Tagi Strona + RODO, 4 min czytania. „Zobacz też” z trzema linkami (pierwszy
artykuł z więcej niż jednym). Nowy komponent `.lista-kontrolna` (sekcja
artykułów w `style.css`): punkty do odhaczania, ten sam kwadracik i animacja
co zgody w formularzu, nic się nie zapisuje. Na głównej wypadła karta
„7 błędów na stronie trenera”. `style.css?v=30`.

## TODO przed publikacją
- [ ] Treść „O nas” — realna (lata doświadczenia, liczba stron, wyróżnik zespołu)
- [ ] FAQ — przejrzeć i doprecyzować odpowiedzi wg realnej oferty (bez wymyślonych cen/terminów)
- [x] ~~Bezpośredni e-mail w sekcji Kontakt na `index.html`~~ — nieaktualne: ta
      sekcja („Kontakt (skrót)”) została usunięta z `index.html` (patrz punkt 6
      wyżej), więc nie ma już gdzie wstawić e-maila na tej stronie. E-mail
      kontaktowy (`kontakt@fitpage.pl`) jest teraz realną, potwierdzoną
      wartością — widoczny w klauzuli RODO na `kontakt.html` i w
      `polityka-prywatnosci.html`.
- [x] Klauzula RODO w `kontakt.html` — dane administratora, cel, podstawa prawna,
      okres przechowywania, prawa osoby, e-mail kontaktowy, prawo skargi do
      PUODO — uzupełnione 16.09.2026, patrz `polityka-prywatnosci.html` wyżej
- [ ] Zgoda marketingowa — doprecyzować kanał i podstawę (art. 10 uśude / art. 172 pt)
- [x] Podłączyć wysyłkę formularza z `kontakt.html` — Formspree, działa na
      obecnym hostingu (Cloudflare); darmowy plan ograniczony do 50
      zgłoszeń/miesiąc — do przypilnowania przy realnym ruchu
- [x] `<title>` + meta description na obu stronach — sprawdzone (`/impeccable audit`,
      15.09.2026): każda strona ma realny, unikalny `<title>` i opis, zero placeholderów
- [ ] Portfolio — opisy realizacji, ewentualnie miniatury (`object-fit: cover` + tło fallback)
- [ ] Test na 375px, test w incognito (obie strony)
- [ ] Wszystkie `<img>` mają `alt` (gdy dojdą zdjęcia)

**Artykuł `czy-chatgpt-poleci-twoje-studio` (10.12.2026).** Ze szkicu
`artykul-czy-chatgpt-poleci-twoje-studio-DRAFT.md` (front matter: plik, title,
description, h1, lead, data). Tło nagłówka z
`artykul-czy-chatgpt-poleci-twoje-studio-hero.jpg` (już rozmyte): hero 1600x900
JPEG + WebP, scrim 0.65 daje min. 4.88:1. OG 1200x630 i kwadratowa okładka
karty wycięte z tego samego zdjęcia. Tagi Strona + AI (nowy tag), 4 min
czytania. Lista kontrolna `.lista-kontrolna`, „Zobacz też”: wizytówka Google,
strona dla studia fitness, pierwszy ekran. CTA „Zobacz, jak wygląda
współpraca” z akapitem o pakiecie Pełny. Lead z front matter użyty w llms.txt
(karty nie mają już leadu).

**Hero z trzema telefonami (10.12.2026).** `.hero__makieta` na index.html
pokazuje `images/hero-telefony.webp`/`.png` (1280x1171 od 14.12.2026, telefony już nieucięte; przezroczyste tło,
cień w pliku, więc bez `drop-shadow`; dolne 4% wygaszone `mask-image`, bo cień
dochodzi do krawędzi). Szerokość: 460px od 900px, 400px tablet, 320px do
768px, 280px do 380px. `mockup1.png`/`.webp` zostają w repo i w allowliście.
Szablony: bez strzałek w przyciskach (mocny, minimalny), w dynamicznym karty
bez lewej krawędzi (wyróżniona tylko tłem). Miniatury mocny/minimalny
odświeżone (zrzut 1440x900 bez plakietki, 800/400 JPG + WebP). `style.css?v=41`.

**Pasek dyscyplin bez pauzy (11.12.2026).** Na prośbę właściciela pasek pod
hero kręci się bez przerwy: usunięty przycisk pauzy (HTML, CSS, script.js 5c)
i pauza na hover/fokus. Przy prefers-reduced-motion pasek nadal stoi
(statyczna lista). `style.css?v=42`, `script.js?v=13`.

**Artykuł `strona-dla-instruktora-padla` (15.12.2026).** Ze szkicu
`artykul-strona-dla-instruktora-padla-DRAFT.md`. Tło nagłówka z
`artykul-strona-dla-instruktora-padla-hero.jpg` (już rozmyte, 1600x900):
hero JPEG + WebP, scrim 0.65 daje min. 5.55:1 (najjaśniejszy piksel). OG
1200x630 i kwadratowa okładka karty wycięte z tego samego zdjęcia. Tagi
Strona + Padel i tenis (nowy tag), 3 min czytania. Lista kontrolna,
„Zobacz też”: czy ChatGPT, wizytówka Google, pierwszy ekran. Lead z front
matter użyty w llms.txt. Bez zmian w CSS (`style.css?v=42`).


**`strona-dla-instruktora.html` (17.12.2026).** Ze szkicu
`strona-dla-instruktora-DRAFT.md`, układ i klasy jak `strona-dla-studia-fitness`.
Makieta `.scena--instruktor`: fikcyjna marka „Smash Padel, Ania Lis”, granat
`#1B2A4A`, koral `#FF6B4A`, chłodna biel `#EEF2F7` (17.12 zamiast złamanej bieli `#F7F4EE`, lista 16 oznak); za telefonem
schematyczny kort `.scena__kort`; koral tylko jako tło z granatowym tekstem
(5.05:1). Pod sceną `figcaption.scena__podpis` „Przykładowy projekt FitPage,
marka fikcyjna” (szkic go wymagał; inne podstrony ofertowe podpisu nie mają).
Sekcje: hero (dwa przyciski, „Umów konsultację” → `kontakt.html?pakiet=Pelny`),
„Dlaczego profil w klubie i Instagram nie wystarczą” (3 × `.potrzeba`),
„Co ma strona instruktora” (`.przygotuj__lista--opis`), „Dla kogo”
(`.oferta-dla-kogo`, dyscypliny jako pigułki), pakiet Pełny, proces, style
(Dynamiczny, Minimalny), 4 FAQ, CTA. JSON-LD: Service + BreadcrumbList +
FAQPage. Linki: „Dla kogo” na głównej (4. pozycja; pozycja trenera
przemianowana na „Strona dla trenera personalnego”), stopka Oferta na
wszystkich stronach, CTA artykułu `strona-dla-instruktora-padla`, sitemap,
llms.txt, `_redirects`. Wyjątek detektora `cramped-padding` jak przy studiu.

**`produkty.html` (17.12.2026), szablony Canva, lista oczekujących.** Ze
szkicu `produkty-strona-DRAFT.md`. `noindex`, poza sitemap i llms.txt, bez
linku w nav; w stopce (Oferta) jako „Szablony Canva”. Grafiki w
`images/produkty/` (JPG od klienta + WebP; podgląd także w wersji 1200 px).
Od 900px zbiorczy podgląd, na telefonie dodatkowo te same grafiki osobno w
przewijanym pasku `.produkt-galeria` (ukrytym od 900px). Formularz
`data-form="lista"` idzie przez wspólny handler w `script.js` na
**`POST /api/lista`** w `src/worker.js`: Origin, honeypot `_gotcha`, limit na
IP (RATE_LIMITER 5/60 s + `listaLimitGodzinowy`: 3 zapisy z IP na godzinę,
licznik w Cache API pod hashem IP), walidacja, wymagana osobna zgoda
`zgoda_lista`. Najpierw mail przez Resend na kontakt@fitpage.pl, temat
„Lista: pakiet Canva”, Reply-To = adres z formularza, w treści tekst zgody
i czas zapisu. Dopiero gdy ten przejdzie, potwierdzenie do osoby: temat
„Jesteś na liście”, Reply-To kontakt@fitpage.pl, wygląd jak potwierdzenie
formularza kontaktowego, jedyny link to fitpage.pl w stopce (od 18.12.2026). Bez JS: 303 na `produkty.html#zapisano` / `#blad-zapisu`
(komunikaty przez `:target`). Cel, podstawa i okres przechowywania opisane
w `polityka-prywatnosci.html` (pkt 2 „Lista oczekujących na pakiet szablonów
Canva”, Resend i Cloudflare dopisani w pkt 3). `_redirects`: `/produkty`.
Imię (lista i formularz kontaktowy, 17.12.2026): `isValidImie` w workerze,
max 40 znaków, bez „http”, „www”, „@”, „<”, „>” (bez względu na wielkość
liter), inaczej 400 `invalid_fields`; ten sam warunek jako `pattern` +
`maxlength="40"` w `kontakt.html` i `produkty.html`, komunikaty w
`fieldErrorMessage` (script.js). Opcjonalne checkboxy „Co jeszcze by Ci się
przydało?” (`name="przydatne"`, krótkie wartości bez przecinków, bo script.js
łączy wybory po „, ”); worker filtruje je przez `LISTA_PRZYDATNE` i wpisuje
pełne opisy do maila „Lista: pakiet Canva”, potwierdzenie bez zmian.
`style.css?v=44`, `script.js?v=15`.
