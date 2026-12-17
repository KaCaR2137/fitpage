/* ===================================================================
   FitPage — script.js
   1. Flaga .js (żeby bez JS treść była normalnie widoczna)
   2. Splash: pomijanie klikiem/klawiszem (reszta to czyste CSS, patrz
      style.css — ta sama "działa też bez JS" zasada co reszta strony)
   3. Menu mobilne (hamburger)
   4. Rok w stopce
   5. Animacje przy scrollu — elementy już widoczne przy pierwszym renderze
      odsłaniają się od razu (poza IO, patrz komentarz przy sekcji), reszta
      przez współdzielony IntersectionObserver + klasa .widoczna, ze
      staggered transitionDelay dla rodzeństwa.
   6. Formularze (kontakt + opinia) — walidacja per-pole + wysyłka (Formspree).
   =================================================================== */
(function () {
  'use strict';

  var docEl = document.documentElement;
  docEl.classList.add('js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------- 2. Splash: pomijanie klikiem/klawiszem ----------------------
     Cała sekwencja (tło, ikona, napis) to czyste CSS @keyframes z
     animation-fill-mode: forwards (patrz .splash w style.css) — kończy się
     sama, bez JS, więc bez niego splash po prostu odtworzy swój czas i
     zniknie (nowy wariant ~1.6s, stary ~1.44s — patrz style.css, "Przełącznik
     nowy/stary"). Ten kod to wyłącznie dodatek: pierwszy klik albo klawisz
     dodaje .splash--skip na OBA elementy .splash (nowy i stary — tylko
     jeden jest akurat widoczny, ale taniej dodać klasę na oba niż sprawdzać
     który to), co ściska WSZYSTKIE trwające animacje do prawie zera (reguła
     w style.css) — każda kończy swoją krzywą i ląduje na zdefiniowanym
     stanie końcowym, więc nic nie "skacze". Pod prefers-reduced-motion
     splash jest i tak ukryty przez CSS — nasłuch poniżej po prostu się nie
     podłącza, bo nie ma czego pomijać. */
  var splashEls = document.querySelectorAll('.splash');
  if (splashEls.length && !reduceMotion) {
    var skipSplash = function () {
      splashEls.forEach(function (el) { el.classList.add('splash--skip'); });
      document.removeEventListener('click', skipSplash);
      document.removeEventListener('keydown', skipSplash);
    };
    document.addEventListener('click', skipSplash);
    document.addEventListener('keydown', skipSplash);
  }

  /* ---------------------- 3. Menu mobilne ---------------------- */
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav__toggle');

  if (nav && toggle) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    nav.querySelectorAll('.nav__links a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------------- 4. Rok w stopce ---------------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) { yearEl.textContent = String(new Date().getFullYear()); }

  /* ---------------------- 5. Animacje przy scrollu ----------------------
     Elementy .reveal, które są w widocznym obszarze już przy pierwszym
     renderze — nie tylko hero, także np. cała treść krótkiej podstrony
     (jedna karta artykułu, kompaktowy hero) mieszcząca się nad zakładką —
     nie są obserwowane przez IntersectionObserver. Dla elementu widocznego
     od startu obserwator odpala swój pierwszy callback niemal natychmiast,
     często zanim przeglądarka zdąży w ogóle wymalować stan początkowy
     `.reveal` (opacity:0). Bez osobnej klatki z tym stanem przejście CSS
     nie ma z czego animować — element zostaje trwale niewidoczny (opacity
     utyka na 0) mimo dodanej klasy .widoczna. Sprawdzamy to raz, na starcie
     skryptu, przez realną pozycję (getBoundingClientRect), nie przez
     przynależność do konkretnej sekcji jak `.hero`. Reszta — faktycznie
     poniżej zakładki — idzie przez IntersectionObserver jak dotąd. */
  function isInViewportNow(el) {
    var rect = el.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight;
  }

  /* Sprzątanie will-change po realnym zakończeniu przejścia (/impeccable
     audit, 22.09.2026, P2): baza CSS (.js .reveal) trzyma will-change:
     opacity, transform, żeby przeglądarka zdążyła przygotować warstwę
     kompozytora PRZED startem animacji — ale sama klasa .reveal nigdy nie
     jest usuwana po odsłonięciu (.widoczna tylko dokłada opacity:1), więc
     bez tej funkcji ponad 100 elementów tej klasy na stronie trzymałoby
     zarezerwowaną warstwę bezterminowo, długo po jednorazowym wjeździe przy
     scrollu. Czyścimy inline stylem (nadpisuje deklarację z klasy) dopiero
     gdy transitionend faktycznie przyjdzie od TEGO elementu, nie od
     dziecka z własnym przejściem (np. hover na linku/przycisku w środku
     karty) — stąd ręczne sprawdzenie e.target zamiast { once: true },
     które usunęłoby nasłuch po pierwszym, niekoniecznie właściwym
     zdarzeniu. Pod prefers-reduced-motion transition jest wyłączony w CSS
     (transition: none), więc transitionend nigdy by tu nie przyszedł —
     ten przypadek jest domknięty osobno, czysto w CSS (patrz
     prefers-reduced-motion w style.css). */
  function releaseWillChangeAfterReveal(el) {
    function onTransitionEnd(e) {
      if (e.target !== el) { return; }
      el.style.willChange = 'auto';
      el.removeEventListener('transitionend', onTransitionEnd);
    }
    el.addEventListener('transitionend', onTransitionEnd);
  }

  function markRevealed(el) {
    el.classList.add('widoczna');
    releaseWillChangeAfterReveal(el);
  }

  var allReveals = document.querySelectorAll('.reveal');
  var immediateReveals = [];
  var scrollReveals = [];
  allReveals.forEach(function (el) {
    (isInViewportNow(el) ? immediateReveals : scrollReveals).push(el);
  });

  var noAnimation = reduceMotion || !('IntersectionObserver' in window);

  // Telefon: bez kaskady i z wcześniejszym startem (15% wysokości ekranu
  // przed wejściem), żeby przy szybkim przewijaniu treść nie była wyszarzona.
  var mobileReveal = window.matchMedia('(max-width: 768px)').matches;
  var staggerStep = mobileReveal ? 0 : 90;

  function revealWithStagger(elements) {
    elements.forEach(function (el, index) {
      if (index > 0 && staggerStep) { el.style.transitionDelay = (index * staggerStep) + 'ms'; }
      markRevealed(el);
    });
  }

  if (noAnimation) {
    revealWithStagger(immediateReveals);
  } else {
    // podwójny requestAnimationFrame: pierwszy domyka bieżącą klatkę,
    // drugi gwarantuje, że przeglądarka zdążyła wymalować stan opacity:0,
    // zanim dodamy klasę wyzwalającą przejście.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { revealWithStagger(immediateReveals); });
    });
  }

  if (noAnimation) {
    // brak animacji — po prostu pokaż wszystko
    scrollReveals.forEach(function (el) { markRevealed(el); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }

        var el = entry.target;

        // kaskada: opóźnienie zależne od pozycji wśród rodzeństwa .reveal
        var parent = el.parentElement;
        var siblings = parent
          ? Array.prototype.filter.call(parent.children, function (c) {
              return c.classList && c.classList.contains('reveal');
            })
          : [el];
        var index = siblings.indexOf(el);
        if (index > 0 && staggerStep) { el.style.transitionDelay = (index * staggerStep) + 'ms'; }

        markRevealed(el);
        observer.unobserve(el);
      });
    }, mobileReveal ? {
      threshold: 0,
      rootMargin: '0px 0px 15% 0px'
    } : {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    scrollReveals.forEach(function (el) { observer.observe(el); });
  }

  /* ---------------------- 5a. O mnie: "Czytaj dalej" (telefon) ---------------------- */
  var oMnieTekst = document.querySelector('.o-nas__text');
  var czytajBtn = document.querySelector('.o-nas__czytaj');
  if (oMnieTekst && czytajBtn) {
    oMnieTekst.classList.add('o-nas__tekst-zwiniety');
    czytajBtn.hidden = false;
    czytajBtn.addEventListener('click', function () {
      var zwiniety = oMnieTekst.classList.toggle('o-nas__tekst-zwiniety');
      czytajBtn.setAttribute('aria-expanded', String(!zwiniety));
      czytajBtn.textContent = zwiniety ? 'Czytaj dalej' : 'Zwiń';
    });
  }

  /* ---------------------- 5b. Cennik: pasek z kropkami (telefon) ----------------------
     Na telefonie karty stoją w poziomym pasku (CSS). Kropki pod spodem
     pokazują, która karta jest na środku, i przewijają do wybranej. Na
     start pasek pokazuje pierwszy, najtańszy pakiet. */
  var pasekCen = document.querySelector('.cennik__pakiety--skrot');
  var kropki = document.querySelector('.cennik__kropki');
  if (pasekCen && kropki) {
    var karty = Array.prototype.slice.call(pasekCen.querySelectorAll('.pakiet'));
    var telefonCennik = window.matchMedia('(max-width: 768px)');

    var przyciski = karty.map(function (karta, i) {
      var b = document.createElement('button');
      b.type = 'button';
      var nazwa = karta.querySelector('.pakiet__nazwa');
      b.setAttribute('aria-label', 'Pakiet ' + (nazwa ? nazwa.textContent.trim() : String(i + 1)));
      b.addEventListener('click', function () { pokazKarte(i, true); zaznacz(i); });
      kropki.appendChild(b);
      return b;
    });
    kropki.hidden = false;

    var pokazKarte = function (i, plynnie) {
      var karta = karty[i];
      var cel = karta.offsetLeft - (pasekCen.clientWidth - karta.offsetWidth) / 2;
      pasekCen.scrollTo({ left: cel, behavior: plynnie && !reduceMotion ? 'smooth' : 'auto' });
    };

    var zaznacz = function (wybrana) {
      var najblizsza = 0;
      if (typeof wybrana === 'number') {
        najblizsza = wybrana;
      } else {
        var srodek = pasekCen.scrollLeft + pasekCen.clientWidth / 2;
        var odleglosc = Infinity;
        karty.forEach(function (karta, i) {
          var d = Math.abs(karta.offsetLeft + karta.offsetWidth / 2 - srodek);
          if (d < odleglosc) { odleglosc = d; najblizsza = i; }
        });
      }
      przyciski.forEach(function (b, i) {
        if (i === najblizsza) { b.setAttribute('aria-current', 'true'); } else { b.removeAttribute('aria-current'); }
      });
    };

    pasekCen.addEventListener('scroll', function () { zaznacz(); }, { passive: true });

    if (telefonCennik.matches) { pokazKarte(0, false); }
    zaznacz();
  }

  /* Pasek artykułów (strona główna): przewijany kontener (overflow-x).
     Palec, kółko i gładzik przewijają go natywnie, myszkę obsługuje
     przeciąganie niżej. Ruch: co klatkę scrollLeft += TEMPO px/s; pozycję
     trzymamy we własnej zmiennej, bo przeglądarka zaokrągla scrollLeft
     i przy 0,5 px na klatkę pasek by stał. Pętla: zawin() przesuwa
     pozycję o szerokość listy; druga lista to kopia, więc skoku nie widać.
     Ruch stoi pod kursorem, przy fokusie, w trakcie przeciągania i dotyku
     (rusza 2,5 s po ostatnim), poza ekranem i przy reduced motion (wtedy
     kopia jest ukryta w CSS). */
  var pasekArt = document.querySelector('.artykuly-pasek');
  if (pasekArt) {
    var TEMPO_ART = 30;
    var listaArt = pasekArt.querySelector('.artykuly-pasek__lista');
    var pozArt = 0;
    var najechany = false;
    var ciagnie = null;
    var przeciagnieto = false;
    var dotykDo = 0;
    var widocznyArt = true;
    var ostatniaKlatka = 0;

    /* pozycję trzymamy między 0,5 a 1,5 szerokości listy, więc pasek zawsze
       ma zapas w obie strony (od zera nie dałoby się przewinąć w lewo) */
    var zawin = function (x) {
      var szer = listaArt.offsetWidth;
      if (reduceMotion || szer <= 0) { return x; }
      if (x < szer * 0.5) { return x + szer; }
      if (x >= szer * 1.5) { return x - szer; }
      return x;
    };
    pozArt = zawin(0);
    pasekArt.scrollLeft = pozArt;
    /* przewijanie ręczne (palec, kółko, klawiatura): zapamiętaj pozycję
       i zawiń pętlę; odstęp > 1 px odróżnia je od naszego ruchu */
    pasekArt.addEventListener('scroll', function () {
      var x = pasekArt.scrollLeft;
      if (Math.abs(x - pozArt) > 1) {
        var n = zawin(x);
        if (n !== x) { pasekArt.scrollLeft = n; }
        pozArt = n;
      }
    }, { passive: true });

    /* myszka: przeciąganie (palec i pióro przewijają natywnie) */
    pasekArt.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) { return; }
      ciagnie = { x: e.clientX, start: pasekArt.scrollLeft, id: e.pointerId };
      przeciagnieto = false;
    });
    pasekArt.addEventListener('pointermove', function (e) {
      if (!ciagnie || e.pointerId !== ciagnie.id) { return; }
      var dx = e.clientX - ciagnie.x;
      if (!przeciagnieto && Math.abs(dx) > 5) {
        przeciagnieto = true;
        pasekArt.setPointerCapture(e.pointerId);
        pasekArt.classList.add('artykuly-pasek--ciagniety');
      }
      if (przeciagnieto) {
        /* przy zawinięciu przesuń też punkt startu, żeby karta nie uciekła spod kursora */
        var cel = ciagnie.start - dx;
        var n = zawin(cel);
        ciagnie.start += n - cel;
        pozArt = n;
        pasekArt.scrollLeft = n;
      }
    });
    var puscArt = function (e) {
      if (!ciagnie || e.pointerId !== ciagnie.id) { return; }
      ciagnie = null;
      pasekArt.classList.remove('artykuly-pasek--ciagniety');
    };
    pasekArt.addEventListener('pointerup', puscArt);
    pasekArt.addEventListener('pointercancel', puscArt);
    /* klik kończący przeciąganie nie otwiera artykułu */
    pasekArt.addEventListener('click', function (e) {
      if (przeciagnieto) { e.preventDefault(); e.stopPropagation(); przeciagnieto = false; }
    }, true);
    /* bez natywnego „przeciągania” obrazków i linków */
    pasekArt.addEventListener('dragstart', function (e) { e.preventDefault(); });

    pasekArt.addEventListener('mouseenter', function () { najechany = true; });
    pasekArt.addEventListener('mouseleave', function () { najechany = false; });
    var dotyk = function () { dotykDo = Date.now() + 2500; };
    pasekArt.addEventListener('touchstart', dotyk, { passive: true });
    pasekArt.addEventListener('touchmove', dotyk, { passive: true });
    pasekArt.addEventListener('touchend', dotyk, { passive: true });

    if (!reduceMotion) {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (wpisy) {
          widocznyArt = wpisy[0].isIntersecting;
        }).observe(pasekArt);
      }
      var klatkaArt = function (t) {
        var dt = ostatniaKlatka ? Math.min(t - ostatniaKlatka, 50) : 0;
        ostatniaKlatka = t;
        /* fokus zatrzymuje tylko z klawiatury (:focus-visible); po kliknięciu
           myszką link też ma fokus, a pasek ma wtedy ruszyć dalej */
        var fokus = document.activeElement;
        var stoi = najechany || ciagnie || !widocznyArt || Date.now() < dotykDo ||
          (pasekArt.contains(fokus) && fokus.matches(':focus-visible'));
        if (!stoi && dt > 0) {
          pozArt = zawin(pozArt + TEMPO_ART * dt / 1000);
          pasekArt.scrollLeft = pozArt;
        }
        requestAnimationFrame(klatkaArt);
      };
      requestAnimationFrame(klatkaArt);
    }
  }

  /* ---------------------- 5d. Przykładowe style: kropki (telefon) ---------------------- */
  var pasekStyli = document.querySelector('.style-pasek__lista');
  var kropkiStyli = document.querySelector('.style-pasek__kropki');
  if (pasekStyli && kropkiStyli) {
    var styleKarty = Array.prototype.slice.call(pasekStyli.children);
    var kropkiS = styleKarty.map(function (li, i) {
      var b = document.createElement('button');
      b.type = 'button';
      var nazwa = li.querySelector('span');
      b.setAttribute('aria-label', 'Styl ' + (nazwa ? nazwa.textContent.trim() : String(i + 1)));
      b.addEventListener('click', function () {
        pasekStyli.scrollTo({ left: li.offsetLeft - pasekStyli.offsetLeft - 20, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
      kropkiStyli.appendChild(b);
      return b;
    });
    var zaznaczStyl = function () {
      var max = pasekStyli.scrollWidth - pasekStyli.clientWidth;
      var i = max > 0 ? Math.round(pasekStyli.scrollLeft / max * (styleKarty.length - 1)) : 0;
      kropkiS.forEach(function (b, j) {
        if (j === i) { b.setAttribute('aria-current', 'true'); } else { b.removeAttribute('aria-current'); }
      });
    };
    pasekStyli.addEventListener('scroll', zaznaczStyl, { passive: true });
    kropkiStyli.hidden = false;
    zaznaczStyl();
  }

  /* ---------------------- 6. Formularze (kontakt + opinia) ----------------------
     Wysyłka: Formspree (action na <form> — hosting to Cloudflare Pages,
     Netlify Forms tam nie działa). Ta sama logika obsługuje oba formularze
     strony (kontakt.html — brief, opinie-dodaj.html — opinia klienta), bo
     każda podstrona ładuje tylko jeden .form naraz; data-form na <form>
     ("brief" / "opinia") wybiera tylko treść komunikatów sukcesu/błędu,
     cała reszta mechaniki jest wspólna. Bez JS formularz działa natywnym
     POST-em wprost na Formspree, które po sukcesie przekierowuje na _next.
     Z JS: walidacja per-pole (komunikaty + aria-invalid/aria-describedby),
     potem fetch na form.action z inline potwierdzeniem, bez przeładowania. */
  var form = document.querySelector('.form');
  var status = document.getElementById('form-status');

  // Pakiet wybrany w cenniku (?pakiet=Pelny z przycisków "Wybieram ...").
  // Stare linki ?pakiet=Trener (dawna nazwa) i ?pakiet=Pełny też zaznaczają Pełny.
  // trafia do ukrytego pola briefu i do krótkiej notki nad formularzem.
  // Tylko znane nazwy, żeby z adresu nie dało się wstrzyknąć dowolnego tekstu.
  var pakietInput = document.getElementById('wybrany-pakiet');
  var pakietNote = document.getElementById('brief-pakiet');
  if (pakietInput) {
    var pakiety = ['Start', 'Pełny', 'Online', 'Opieka', 'Opieka Plus'];
    var wybrany = new URLSearchParams(window.location.search).get('pakiet');
    if (wybrany === 'Trener' || wybrany === 'Pelny') { wybrany = 'Pełny'; }
    if (pakiety.indexOf(wybrany) !== -1) {
      pakietInput.value = wybrany;
      if (pakietNote) {
        pakietNote.textContent = 'Wybrany pakiet: ' + wybrany + '. Jeśli zmienisz zdanie, napisz o tym w uwagach na końcu.';
        pakietNote.hidden = false;
      }
    }
  }
  // Styl wybrany na szablony.html (?styl=mocny z przycisków "Chcę w tym stylu").
  var stylSelect = document.getElementById('wybrany-styl');
  if (stylSelect) {
    var style = { mocny: 'Mocny', jasny: 'Jasny', dynamiczny: 'Dynamiczny', minimalny: 'Minimalny', naturalny: 'Naturalny' };
    var stylZAdresu = new URLSearchParams(window.location.search).get('styl');
    if (stylZAdresu && Object.prototype.hasOwnProperty.call(style, stylZAdresu)) {
      stylSelect.value = style[stylZAdresu];
      if (pakietNote) {
        var notka = 'Wybrany styl: ' + style[stylZAdresu] + '. Możesz go zmienić w ostatnim kroku briefu.';
        pakietNote.textContent = pakietNote.hidden ? notka : pakietNote.textContent + ' ' + notka;
        pakietNote.hidden = false;
      }
    }
  }
  var submitBtn = form ? form.querySelector('button[type="submit"]') : null;
  var formType = form ? (form.dataset.form || 'brief') : null;

  // Spinner + zamiana tekstu na przycisku w trakcie wysyłki ("Wysyłanie…",
  // 04.10.2026) — submitLabelDefault zapamiętany raz na starcie, żeby było
  // do czego wrócić po błędzie (po sukcesie panel i tak zastępuje cały
  // formularz dla briefu; dla opinii przycisk wraca do normalnego stanu,
  // bo tam nadal jest potrzebny, gdyby ktoś wysłał kolejną opinię).
  var submitLabel = submitBtn ? submitBtn.querySelector('.btn__label') : null;
  var submitLabelDefault = submitLabel ? submitLabel.textContent : '';

  // Panel sukcesu briefu — tylko kontakt.html ma te elementy w DOM, więc
  // na opinie-dodaj.html wszystkie poniższe będą null i formType==='brief'
  // nigdy tam nie zajdzie (data-form="opinia" na tamtym formularzu), więc
  // nie trzeba dodatkowo sprawdzać, która strona się właśnie wykonuje.
  var briefSection = document.getElementById('brief-section');
  var briefSuccessPanel = document.getElementById('brief-success');
  var briefSuccessText = document.getElementById('brief-success-text');
  var briefBackLink = document.querySelector('.brief__back');

  // Grupa radio/checkboxów nie ma wspólnego id: każdy input w grupie ma
  // inny id (albo żaden), ale ten sam name, więc błąd wiążemy przez name.
  function isGroupField(field) {
    return field.type === 'radio' || field.type === 'checkbox' && !!field.closest('[data-required-group]');
  }
  function errorIdFor(field) {
    return (isGroupField(field) ? field.name : field.id) + '-error';
  }

  var fieldMessages = {
    'imie-nazwisko': 'Podaj imię i nazwisko.',
    'nazwa': 'Podaj nazwę, pod którą działasz. Może to być samo imię i nazwisko.',
    'email': 'Podaj adres e-mail.',
    'telefon': 'Podaj numer telefonu.',
    'miasto': 'Podaj miasto, w którym pracujesz.',
    'forma_zajec': 'Zaznacz przynajmniej jedną formę zajęć.',
    'dyscyplina': 'Wybierz przynajmniej jedną dyscyplinę.',
    'specjalizacja': 'Zaznacz przynajmniej jedną specjalizację.',
    'specjalizacja-inne': 'Wpisz, jaka to specjalizacja.',
    'grupa-docelowa': 'Napisz, z kim najczęściej pracujesz.',
    'kontakt_klientow': 'Zaznacz przynajmniej jeden sposób kontaktu.',
    'mail_domena': 'Wybierz jedną z opcji.',
    'termin': 'Wybierz termin.',
    'wizja': 'Napisz chociaż kilka zdań o Twojej wizji strony.',
    'zgoda-kontakt': 'Zaznacz zgodę, żeby wysłać brief.',
    'tresc-opinii': 'Napisz treść swojej opinii.',
    'ocena': 'Wybierz ocenę w gwiazdkach.',
    'zgoda-publikacja': 'Zaznacz zgodę, żeby opublikować opinię.',
    'lista-imie': 'Podaj imię.',
    'lista-email': 'Podaj adres e-mail.',
    'zgoda-lista': 'Zaznacz zgodę, żebym mógł napisać o premierze.'
  };

  function fieldErrorMessage(field) {
    if (isGroupField(field)) { return fieldMessages[field.name] || 'Wybierz jedną z opcji.'; }
    if (field.validity.patternMismatch && field.id === 'imie-nazwisko') {
      return 'Wpisz imię i nazwisko, bez linków i znaków @ < >.';
    }
    if (field.validity.patternMismatch && field.id === 'lista-imie') {
      return 'Wpisz samo imię, bez linków i znaków @ < >.';
    }
    if (field.type === 'email' && field.validity.typeMismatch) {
      return 'Podaj poprawny adres e-mail (np. jan@przyklad.pl).';
    }
    return fieldMessages[field.id] || 'Uzupełnij to pole.';
  }

  function clearFieldError(field) {
    field.removeAttribute('aria-invalid');
    var group = field.closest('.form__radio-group');
    if (group) { group.classList.remove('is-invalid'); }
    var errorEl = document.getElementById(errorIdFor(field));
    if (errorEl) { errorEl.textContent = ''; }
  }

  function showFieldError(field) {
    field.setAttribute('aria-invalid', 'true');
    var group = field.closest('.form__radio-group');
    if (group) { group.classList.add('is-invalid'); }
    var errorEl = document.getElementById(errorIdFor(field));
    if (errorEl) { errorEl.textContent = fieldErrorMessage(field); }
  }

  function validateField(field) {
    if (field.checkValidity()) { clearFieldError(field); } else { showFieldError(field); }
  }

  // Komunikaty sukcesu/błędu zależne od typu formularza (data-form na <form>);
  // reszta logiki (timeout, parsowanie błędu Formspree, walidacja) jest wspólna.
  // "brief" w formSuccessMessages zostaje jako nieużywany fallback (sukces
  // briefu idzie teraz przez panel .brief-success, patrz niżej) — zostawiony
  // na wypadek, gdyby panel kiedyś zniknął z DOM na jakiejś stronie.
  var formSuccessMessages = {
    brief: 'Dziękuję! Brief dotarł, odezwę się wkrótce z propozycją zakresu i wyceną.',
    opinia: 'Dziękuję za opinię! Po weryfikacji pojawi się na stronie.',
    lista: 'Dziękuję, jesteś na liście. Napiszę, gdy pakiet będzie gotowy.'
  };
  // Błąd briefu (04.10.2026): jeden, stały komunikat zamiast rozróżniania
  // timeoutu/treści błędu Formspree/przypadku ogólnego jak wcześniej — to
  // właśnie ta różnorodność wariantów była częścią problemu z czytelnością.
  // Opinia zostaje przy starym, bardziej szczegółowym zachowaniu (patrz
  // .catch niżej) — nikt nie zgłaszał tam tego samego problemu.
  var formGenericErrorMessages = {
    brief: 'Coś poszło nie tak. Spróbuj jeszcze raz albo napisz na kontakt@fitpage.pl',
    opinia: 'Nie udało się wysłać opinii. Spróbuj ponownie albo zadzwoń: 535 721 592.',
    lista: 'Nie udało się zapisać. Spróbuj jeszcze raz albo napisz na kontakt@fitpage.pl.'
  };

  if (form && status) {
    var formFields = Array.prototype.slice.call(form.querySelectorAll(
      '.form__row input, .form__row textarea, .form__consent > input[required], .form__rating-group input[required], .form__radio-group input[required]'
    ));

    // Grupa checkboxów "min. 1": błąd trzymamy na pierwszym polu grupy
    // (setCustomValidity), żeby działało zwykłe checkValidity().
    var requiredGroups = Array.prototype.slice.call(form.querySelectorAll('[data-required-group]'));
    function syncGroup(group) {
      var boxes = group.querySelectorAll('input[type="checkbox"]');
      var anyChecked = Array.prototype.some.call(boxes, function (b) { return b.checked; });
      boxes[0].setCustomValidity(anyChecked ? '' : 'min-1');
      return boxes[0];
    }
    requiredGroups.forEach(function (group) {
      var first = syncGroup(group);
      formFields.push(first);
      group.querySelectorAll('input[type="checkbox"]').forEach(function (box) {
        box.addEventListener('change', function () {
          syncGroup(group);
          first.classList.add('is-touched');
          validateField(first);
        });
      });
    });

    /* ---- 6b. Dyscyplina: combobox wielokrotnego wyboru (kontakt.html) ----
       Wzorzec ARIA combobox + listbox (APG "list autocomplete"): fokus
       zostaje w polu, aktywna opcja przez aria-activedescendant. Wybrane
       pozycje to chipy pod polem (max 5) i trafiają do ukrytego pola
       name="dyscyplina" jako nazwy bez emotek, po przecinku. Widoczne pole
       traci name/list/required: o poprawności decyduje setCustomValidity
       (min. 1 chip), więc działa zwykłe validateField/validateWithin. */
    var dyscWrap = form.querySelector('[data-dyscyplina]');
    if (dyscWrap) {
      (function () {
        var MAX = 5;
        var input = dyscWrap.querySelector('#dyscyplina');
        var pole = dyscWrap.querySelector('.dyscyplina__pole');
        var datalist = dyscWrap.querySelector('datalist');
        var hint = dyscWrap.querySelector('#dyscyplina-hint');
        var options = Array.prototype.map.call(datalist.options, function (o) {
          return { name: o.value, emoji: o.dataset.emoji || '' };
        });
        datalist.remove();

        function norm(s) {
          return s.toLocaleLowerCase('pl').replace(/ł/g, 'l').normalize('NFD')
            .replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
        }
        options.forEach(function (o) { o.key = norm(o.name); });

        var hidden = document.createElement('input');
        hidden.type = 'hidden';
        hidden.name = 'dyscyplina';
        pole.after(hidden);

        input.removeAttribute('name');
        input.removeAttribute('list');
        input.required = false;
        input.maxLength = 60;
        input.setAttribute('role', 'combobox');
        input.setAttribute('aria-autocomplete', 'list');
        input.setAttribute('aria-expanded', 'false');
        input.setAttribute('aria-controls', 'dyscyplina-lista');
        hint.textContent = 'Wpisz albo wybierz z listy (strzałki i Enter). Możesz dodać kilka, do 5.';

        var listbox = document.createElement('ul');
        listbox.id = 'dyscyplina-lista';
        listbox.className = 'dyscyplina__lista';
        listbox.setAttribute('role', 'listbox');
        listbox.setAttribute('aria-labelledby', 'dyscyplina-label');
        listbox.hidden = true;
        pole.appendChild(listbox);

        var chips = document.createElement('ul');
        chips.className = 'dyscyplina__chipy';
        chips.setAttribute('aria-label', 'Wybrane dyscypliny');
        chips.hidden = true;
        hidden.after(chips);

        var live = document.createElement('p');
        live.className = 'visually-hidden';
        live.setAttribute('aria-live', 'polite');
        chips.after(live);

        var selected = []; // { name, emoji, key }
        var current = [];  // opcje widoczne w liście: { name, emoji, key, inna? }
        var active = -1;

        function announce(text) {
          live.textContent = '';
          setTimeout(function () { live.textContent = text; }, 30);
        }

        function sync() {
          hidden.value = selected.map(function (s) { return s.name; }).join(', ');
          input.setCustomValidity(selected.length ? '' : 'min-1');
          if (input.classList.contains('is-touched')) { validateField(input); }
          chips.hidden = !selected.length;
        }

        function renderChips() {
          chips.textContent = '';
          selected.forEach(function (s) {
            var li = document.createElement('li');
            li.className = 'dyscyplina__chip';
            var em = document.createElement('span');
            em.className = 'dyscyplina__emoji';
            em.setAttribute('aria-hidden', 'true');
            em.textContent = s.emoji;
            var txt = document.createElement('span');
            txt.className = 'dyscyplina__chip-nazwa';
            txt.textContent = s.name;
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'dyscyplina__usun';
            btn.setAttribute('aria-label', 'Usuń: ' + s.name);
            btn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
            btn.addEventListener('click', function () { remove(s, true); });
            li.appendChild(em);
            li.appendChild(txt);
            li.appendChild(btn);
            chips.appendChild(li);
          });
        }

        function isOpen() { return !listbox.hidden; }

        function setActive(i) {
          var items = listbox.querySelectorAll('[role="option"]');
          active = i;
          Array.prototype.forEach.call(items, function (el, idx) {
            el.classList.toggle('is-active', idx === i);
          });
          if (i > -1 && items[i]) {
            input.setAttribute('aria-activedescendant', items[i].id);
            var el = items[i];
            if (el.offsetTop < listbox.scrollTop) {
              listbox.scrollTop = el.offsetTop;
            } else if (el.offsetTop + el.offsetHeight > listbox.scrollTop + listbox.clientHeight) {
              listbox.scrollTop = el.offsetTop + el.offsetHeight - listbox.clientHeight;
            }
          } else {
            input.removeAttribute('aria-activedescendant');
          }
        }

        function fitToViewport() {
          // Lista mieści się pod polem: wysokość wg miejsca do dołu ekranu
          // (z klawiaturą ekranową liczy visualViewport), min. 3 opcje.
          var vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
          var below = vh - input.getBoundingClientRect().bottom - 12;
          listbox.style.maxHeight = Math.max(156, Math.min(320, below)) + 'px';
          var rect = listbox.getBoundingClientRect();
          if (rect.bottom > vh) {
            window.scrollBy({ top: rect.bottom - vh + 12, behavior: 'instant' });
          }
        }

        function render() {
          var q = norm(input.value);
          var chosen = selected.map(function (s) { return s.key; });
          listbox.textContent = '';
          current = [];

          if (selected.length >= MAX) {
            var full = document.createElement('li');
            full.className = 'dyscyplina__info';
            full.setAttribute('role', 'presentation');
            full.textContent = 'Wybrano już 5 dyscyplin. Usuń jedną, żeby dodać inną.';
            listbox.appendChild(full);
          } else {
            current = options.filter(function (o) {
              return chosen.indexOf(o.key) === -1 && (!q || o.key.indexOf(q) > -1);
            });
            // "Inna" tylko gdy nic z listy nie pasuje (i nie jest to już wybrana pozycja).
            if (q && !current.length && chosen.indexOf(q) === -1) {
              var wpis = input.value.trim().replace(/\s+/g, ' ');
              current.push({ name: wpis.charAt(0).toLocaleUpperCase('pl') + wpis.slice(1), emoji: '✏️', key: q, inna: true });
            }
            current.forEach(function (o, i) {
              var li = document.createElement('li');
              li.id = 'dyscyplina-opcja-' + i;
              li.className = 'dyscyplina__opcja' + (o.inna ? ' dyscyplina__opcja--inna' : '');
              li.setAttribute('role', 'option');
              li.setAttribute('aria-selected', 'false');
              var em = document.createElement('span');
              em.className = 'dyscyplina__emoji';
              em.setAttribute('aria-hidden', 'true');
              em.textContent = o.emoji;
              var txt = document.createElement('span');
              txt.textContent = o.inna ? 'Inna: ' + o.name : o.name;
              li.appendChild(em);
              li.appendChild(txt);
              li.addEventListener('click', function () { choose(o); });
              listbox.appendChild(li);
            });
            if (!current.length) {
              var none = document.createElement('li');
              none.className = 'dyscyplina__info';
              none.setAttribute('role', 'presentation');
              none.textContent = q ? 'Ta dyscyplina jest już wybrana.' : 'Wszystkie dyscypliny z listy są już wybrane. Wpisz własną.';
              listbox.appendChild(none);
            }
          }
          // Przy wpisywaniu pierwsza pasująca opcja jest od razu aktywna (Enter ją wybiera).
          setActive(q && current.length ? 0 : -1);
        }

        function open() {
          render();
          if (!isOpen()) {
            listbox.hidden = false;
            input.setAttribute('aria-expanded', 'true');
          }
          fitToViewport();
        }

        function close() {
          if (!isOpen()) { return; }
          listbox.hidden = true;
          input.setAttribute('aria-expanded', 'false');
          setActive(-1);
        }

        function choose(o) {
          if (selected.length >= MAX) { return; }
          if (o.inna) {
            var known = options.filter(function (x) { return x.key === o.key; })[0];
            if (known) { o = known; }
          }
          if (!o.name || selected.some(function (s) { return s.key === o.key; })) { return; }
          selected.push({ name: o.name, emoji: o.emoji, key: o.key });
          input.value = '';
          renderChips();
          sync();
          announce('Dodano: ' + o.name + '. Wybrano ' + selected.length + ' z ' + MAX + '.');
          input.focus();
          if (isOpen()) { render(); fitToViewport(); }
        }

        function remove(s, fromButton) {
          var idx = selected.indexOf(s);
          if (idx === -1) { return; }
          selected.splice(idx, 1);
          renderChips();
          sync();
          announce('Usunięto: ' + s.name + '. Wybrano ' + selected.length + ' z ' + MAX + '.');
          if (isOpen()) { render(); }
          if (fromButton) {
            var btns = chips.querySelectorAll('.dyscyplina__usun');
            var next = btns[Math.min(idx, btns.length - 1)];
            (next || input).focus();
          }
        }

        input.addEventListener('input', function () { open(); });
        input.addEventListener('click', function () { if (!isOpen()) { open(); } });

        input.addEventListener('keydown', function (e) {
          var n = current.length;
          switch (e.key) {
            case 'ArrowDown':
              e.preventDefault();
              if (!isOpen()) { open(); }
              if (n) { setActive(active < n - 1 ? active + 1 : 0); }
              break;
            case 'ArrowUp':
              e.preventDefault();
              if (!isOpen()) { open(); }
              if (n) { setActive(active > 0 ? active - 1 : n - 1); }
              break;
            case 'Home':
            case 'End':
              if (isOpen() && n && active > -1) {
                e.preventDefault();
                setActive(e.key === 'Home' ? 0 : n - 1);
              }
              break;
            case 'Enter':
              if (isOpen() && active > -1 && current[active]) {
                e.preventDefault();
                choose(current[active]);
              } else if (input.value.trim()) {
                // Wpisany tekst bez aktywnej opcji: nie wysyłaj kroku, pokaż listę.
                e.preventDefault();
                open();
              }
              break;
            case 'Escape':
              if (isOpen()) { e.preventDefault(); close(); }
              else if (input.value) { e.preventDefault(); input.value = ''; }
              break;
            case 'Backspace':
              if (!input.value && selected.length) {
                e.preventDefault();
                remove(selected[selected.length - 1], false);
              }
              break;
            case 'Tab':
              close();
              break;
          }
        });

        // Klik w listę nie zabiera fokusu z pola (inaczej blur zamknąłby listę przed click).
        listbox.addEventListener('mousedown', function (e) { e.preventDefault(); });
        document.addEventListener('pointerdown', function (e) {
          if (isOpen() && !pole.contains(e.target)) { close(); }
        });
        input.addEventListener('blur', function () {
          setTimeout(function () {
            if (!pole.contains(document.activeElement)) { close(); }
          }, 0);
        });
        window.addEventListener('resize', function () { if (isOpen()) { fitToViewport(); } });

        form.addEventListener('reset', function () {
          selected = [];
          renderChips();
          close();
          setTimeout(sync, 0);
        });

        sync();
      })();
    }

    // Pola pokazywane po zaznaczeniu opcji (np. "Inne", "Domenę").
    // Ukryte pole jest wyłączone, więc nie trafia ani do walidacji, ani do wysyłki.
    var toggles = Array.prototype.slice.call(form.querySelectorAll('[data-toggles]'));
    function syncToggle(input) {
      var row = document.getElementById(input.dataset.toggles);
      if (!row) { return; }
      row.hidden = !input.checked;
      row.querySelectorAll('input, textarea').forEach(function (field) {
        field.disabled = !input.checked;
        if (field.hasAttribute('data-required-when-shown')) { field.required = input.checked; }
        if (!input.checked) { field.classList.remove('is-touched'); clearFieldError(field); }
      });
    }
    toggles.forEach(function (input) {
      syncToggle(input);
      input.addEventListener('change', function () { syncToggle(input); });
    });

    // "Jeszcze nic" wyklucza pozostałe opcje w swojej grupie i odwrotnie.
    form.querySelectorAll('[data-exclusive]').forEach(function (exclusive) {
      var siblings = exclusive.closest('fieldset').querySelectorAll('input[type="checkbox"]');
      siblings.forEach(function (box) {
        box.addEventListener('change', function () {
          if (!box.checked) { return; }
          siblings.forEach(function (other) {
            if ((box === exclusive) !== (other === exclusive) && other.checked) {
              other.checked = false;
              if (other.hasAttribute('data-toggles')) { syncToggle(other); }
            }
          });
        });
      });
    });

    function validateWithin(container) {
      var firstInvalid = null;
      requiredGroups.forEach(syncGroup);
      formFields.forEach(function (field) {
        if (field.disabled || !container.contains(field)) { return; }
        field.classList.add('is-touched');
        validateField(field);
        if (!firstInvalid && !field.validity.valid) { firstInvalid = field; }
      });
      return firstInvalid;
    }

    // Tryb krokowy włącza dopiero JS; bez niego kroki są jedną długą stroną.
    var steps = Array.prototype.slice.call(form.querySelectorAll('.form__step'));
    var currentStep = 0;
    var progress = form.querySelector('.form__progress');
    var progressLabel = form.querySelector('.form__progress-label');
    var progressFill = form.querySelector('.form__progress-fill');
    var stepped = steps.length > 1 && !!progress;

    function stepTitle(step) {
      var legend = step.querySelector('.form__step-title');
      return legend ? legend.lastChild.textContent.trim() : '';
    }

    function showStep(index, moveFocus) {
      currentStep = index;
      steps.forEach(function (step, i) { step.classList.toggle('is-active', i === index); });
      progressLabel.textContent = 'Krok ' + (index + 1) + ' z ' + steps.length + ': ' + stepTitle(steps[index]);
      progressFill.style.width = ((index + 1) / steps.length * 100) + '%';
      if (moveFocus) {
        progress.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        steps[index].querySelector('.form__step-title').focus({ preventScroll: true });
      }
    }

    function goNext() {
      var invalid = validateWithin(steps[currentStep]);
      if (invalid) { invalid.focus(); return; }
      if (currentStep < steps.length - 1) { showStep(currentStep + 1, true); }
    }

    if (stepped) {
      form.classList.add('is-stepped');
      progress.hidden = false;
      form.querySelectorAll('.form__step-nav, [data-step-prev]').forEach(function (el) { el.hidden = false; });
      form.querySelectorAll('[data-step-next]').forEach(function (btn) { btn.addEventListener('click', goNext); });
      form.querySelectorAll('[data-step-prev]').forEach(function (btn) {
        btn.addEventListener('click', function () { showStep(Math.max(0, currentStep - 1), true); });
      });
      showStep(0, false);
    }

    // Pola wielokrotnego wyboru wysyłamy jako jedną wartość, po przecinku.
    function collectFormData() {
      var grouped = {};
      var order = [];
      new FormData(form).forEach(function (value, key) {
        if (!grouped[key]) { grouped[key] = []; order.push(key); }
        grouped[key].push(value);
      });
      var out = new FormData();
      order.forEach(function (key) { out.append(key, grouped[key].join(', ')); });
      return out;
    }

    formFields.forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.classList.contains('is-touched')) { validateField(field); }
      });
      if (field.type === 'checkbox' || field.type === 'radio') {
        field.addEventListener('change', function () {
          field.classList.add('is-touched');
          validateField(field);
        });
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // Enter w polu na wcześniejszym kroku działa jak "Dalej".
      if (stepped && currentStep < steps.length - 1) { goNext(); return; }

      var firstInvalid = validateWithin(form);
      if (firstInvalid) {
        if (stepped) {
          var invalidStep = steps.findIndex(function (step) { return step.contains(firstInvalid); });
          if (invalidStep !== currentStep && invalidStep > -1) { showStep(invalidStep, false); }
        }
        status.textContent = 'Popraw zaznaczone pola.';
        status.className = 'form__status is-err';
        status.setAttribute('role', 'alert');
        firstInvalid.focus();
        return;
      }
      status.textContent = '';
      status.className = 'form__status';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add('is-loading');
      }
      if (submitLabel) { submitLabel.textContent = 'Wysyłanie…'; }
      status.textContent = 'Wysyłanie…';
      status.className = 'form__status';
      status.setAttribute('role', 'status');

      // 15 s limit na fetch — bez tego, przy złej sieci albo martwym
      // endpointzie, żądanie mogłoby wisieć bez końca, a przycisk zostałby
      // zablokowany na stałe.
      var controller = ('AbortController' in window) ? new AbortController() : null;
      var timeoutId = controller && setTimeout(function () { controller.abort(); }, 15000);
      var payload = collectFormData();

      fetch(form.action, {
        method: form.method,
        body: payload,
        headers: { 'Accept': 'application/json' },
        signal: controller ? controller.signal : undefined
      }).then(function (res) {
        if (res.ok) {
          // Wartości pól trzeba odczytać PRZED form.reset() niżej, bo reset
          // je czyści — potrzebne i do maila przez Resend, i do treści
          // panelu sukcesu (imię, e-mail w zdaniu "Potwierdzenie wysłałem
          // na...").
          var imieField = document.getElementById('imie-nazwisko');
          var emailField = document.getElementById('email');

          // Dodatkowe maile przez Resend (/api/potwierdz-kontakt), tylko dla
          // briefu z kontakt.html — niezależne od zgłoszenia do Formspree
          // powyżej, które zostaje bez zmian. Endpoint wysyła dwa maile:
          // podziękowanie do klienta i kopię całego briefu na
          // kontakt@fitpage.pl (dodane 04.10.2026 — druga, niezależna od
          // Formspree ścieżka dostarczenia treści formularza, na wypadek
          // gdyby Formspree oznaczył realne zgłoszenie jako spam i nie
          // wysłał maila). Fire-and-forget: błąd tego wywołania (sieć,
          // serwer, cokolwiek) jest tylko logowany do konsoli, nigdy nie
          // trafia do użytkownika — to dodatek, nie krytyczna ścieżka
          // zgłoszenia (ta już poszła do Formspree wyżej), i w szczególności
          // nigdy nie wpływa na to, który stan sukcesu widzi użytkownik
          // niżej — ten zależy wyłącznie od odpowiedzi Formspree.
          if (formType === 'brief') {
            // Ten sam honeypot co w zgłoszeniu do Formspree (name="_gotcha")
            // — przekazany dalej bez zmian, endpoint sam decyduje, co z nim zrobić.
            var gotchaField = form.querySelector('[name="_gotcha"]');
            if (imieField && emailField && imieField.value && emailField.value) {
              // Wszystkie pola briefu (poza honeypotem i plumbingiem
              // Formspree _subject/_next, które endpoint i tak by
              // zignorował) — do kopii briefu wysyłanej na
              // kontakt@fitpage.pl. Budowane z tego samego FormData co
              // zgłoszenie do Formspree powyżej, więc żadne pole nie
              // wymaga osobnego, ręcznego odczytu po id.
              var fields = {};
              payload.forEach(function (value, key) {
                if (key === '_subject' || key === '_next' || key === '_gotcha') { return; }
                fields[key] = value;
              });

              fetch('/api/potwierdz-kontakt', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  imie: imieField.value,
                  email: emailField.value,
                  honeypot: gotchaField ? gotchaField.value : '',
                  fields: fields
                })
              }).catch(function (err) {
                if (window.console && console.warn) {
                  console.warn('Maile przez Resend nie powiodły się:', err);
                }
              });
            }
          }

          // Panel sukcesu briefu (04.10.2026) — zastępuje cały formularz,
          // zamiast krótkiej linijki tekstu pod przyciskiem jak wcześniej.
          // Niezależny od wyniku autorespondera Resend powyżej: ten panel
          // reaguje wyłącznie na res.ok z Formspree, dokładnie jak wymaga
          // zadanie ("niezależnie od wyniku autorespondera"). Opinia
          // (formType !== 'brief') zostaje przy starym, krótkim komunikacie
          // w .form__status — ten panel istnieje tylko na kontakt.html.
          if (formType === 'brief' && briefSection && briefSuccessPanel && briefSuccessText) {
            var imieVal = imieField ? imieField.value.trim() : '';
            var emailVal = emailField ? emailField.value.trim() : '';
            briefSuccessText.textContent = 'Dzięki, ' + imieVal + '! Odezwę się w ciągu 24 godzin roboczych. '
              + 'Potwierdzenie wysłałem na ' + emailVal + '. Jeśli go nie widzisz, zajrzyj do spamu.';

            if (briefBackLink) { briefBackLink.hidden = true; }
            briefSection.classList.add('is-submitted');

            // scrollIntoView + focus, żeby panel był od razu widoczny także
            // na telefonie (formularz bywa dłuższy niż ekran, bez tego
            // panel pojawiłby się poza widokiem, przewinięty w miejscu,
            // gdzie stał przycisk) — smooth tylko bez
            // prefers-reduced-motion, reduceMotion zdefiniowany wyżej w tym
            // pliku (sekcja 1). tabindex="-1" w HTML pozwala na .focus()
            // mimo że to zwykły <div>, nie wchodzi przy tym w normalny
            // tab-order.
            briefSuccessPanel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            briefSuccessPanel.focus();
          } else {
            status.textContent = formSuccessMessages[formType] || formSuccessMessages.brief;
            status.className = 'form__status is-ok';
            status.setAttribute('role', 'status');
          }

          form.reset();
          formFields.forEach(function (field) {
            field.classList.remove('is-touched');
            clearFieldError(field);
          });
          requiredGroups.forEach(syncGroup);
          toggles.forEach(syncToggle);
          if (stepped) { showStep(0, false); }
          return;
        }
        // Formspree zwraca przy błędzie JSON z opisem (np. błąd walidacji
        // pola po stronie serwera albo przekroczony miesięczny limit
        // zgłoszeń) — spróbuj go odczytać zamiast od razu pokazywać
        // ten sam ogólny komunikat niezależnie od przyczyny.
        return res.json().catch(function () { return null; }).then(function (body) {
          var detail = null;
          if (body && Array.isArray(body.errors) && body.errors.length) {
            detail = body.errors.map(function (item) { return item.message; }).filter(Boolean).join(' ');
          } else if (body && typeof body.error === 'string') {
            detail = body.error;
          }
          throw new Error(detail || 'formspree-error');
        });
      }).catch(function (err) {
        if (window.console && console.warn) { console.warn('Wysyłka formularza nie powiodła się:', err); }
        if (formType === 'brief' || formType === 'lista') {
          // Jeden, stały komunikat dla briefu (i listy na produkty.html, której
          // Worker zwraca tylko kody błędów, nie zdania dla człowieka) (04.10.2026) — patrz
          // formGenericErrorMessages wyżej, niezależnie od przyczyny
          // (timeout, błąd Formspree, cokolwiek innego). Dane w polach
          // zostają: nie ma tu form.reset(), submitBtn wraca do stanu
          // aktywnego w .finally() niżej.
          status.textContent = formGenericErrorMessages[formType];
        } else {
          var timedOut = err && err.name === 'AbortError';
          var serverMessage = (!timedOut && err && err.message && err.message !== 'formspree-error') ? err.message : null;
          if (timedOut) {
            status.textContent = 'Wysyłka trwa zbyt długo, sprawdź połączenie i spróbuj ponownie, albo zadzwoń: 535 721 592.';
          } else if (serverMessage) {
            status.textContent = serverMessage + ' Możesz też zadzwonić: 535 721 592.';
          } else {
            status.textContent = formGenericErrorMessages[formType] || formGenericErrorMessages.brief;
          }
        }
        status.className = 'form__status is-err';
        status.setAttribute('role', 'alert');
      }).finally(function () {
        if (timeoutId) { clearTimeout(timeoutId); }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove('is-loading');
        }
        if (submitLabel) { submitLabel.textContent = submitLabelDefault; }
      });
    });
  }
})();

/* Podgląd szablonu w oknie (szablony.html). Bez JS przycisk "Podgląd"
   otwiera szablon jako zwykłą stronę. */
(function () {
  var okno = document.querySelector('.podglad');
  if (!okno || typeof okno.showModal !== 'function') { return; }

  var tytul = okno.querySelector('.podglad__tytul');
  var scena = okno.querySelector('.podglad__scena');
  var ramka = okno.querySelector('.podglad__ramka');
  var iframe = okno.querySelector('.podglad__iframe');
  var wybierz = okno.querySelector('.podglad__wybierz');
  var zamknij = okno.querySelector('.podglad__zamknij');
  var przelaczniki = Array.prototype.slice.call(okno.querySelectorAll('.podglad__przelacznik'));
  var SZEROKOSCI = { telefon: 390, komputer: 1440 };
  var widok = 'telefon';
  var otwierajacy = null;

  function dopasuj() {
    var styl = getComputedStyle(scena);
    var w = scena.clientWidth - parseFloat(styl.paddingLeft) - parseFloat(styl.paddingRight);
    var h = scena.clientHeight - parseFloat(styl.paddingTop) - parseFloat(styl.paddingBottom);
    var baza = SZEROKOSCI[widok];
    var skala = Math.min(1, w / baza);
    ramka.style.width = Math.floor(baza * skala) + 'px';
    ramka.style.height = h + 'px';
    iframe.style.width = baza + 'px';
    iframe.style.height = Math.ceil(h / skala) + 'px';
    iframe.style.transform = skala < 1 ? 'scale(' + skala + ')' : 'none';
  }

  function ustawWidok(nowy) {
    widok = nowy;
    przelaczniki.forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.widok === nowy ? 'true' : 'false');
    });
    okno.classList.toggle('podglad--telefon', nowy === 'telefon');
    dopasuj();
  }

  document.querySelectorAll('[data-podglad]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      otwierajacy = link;
      var nazwa = link.dataset.nazwa;
      tytul.textContent = 'Podgląd: ' + nazwa;
      iframe.title = 'Podgląd szablonu w stylu ' + nazwa;
      iframe.src = link.getAttribute('href');
      wybierz.href = 'kontakt.html?styl=' + link.dataset.podglad;
      okno.showModal();
      ustawWidok(window.matchMedia('(min-width: 900px)').matches ? 'komputer' : 'telefon');
      zamknij.focus();
    });
  });

  przelaczniki.forEach(function (b) {
    b.addEventListener('click', function () { ustawWidok(b.dataset.widok); });
  });

  zamknij.addEventListener('click', function () { okno.close(); });

  // Klik w tło poza oknem zamyka podgląd.
  okno.addEventListener('click', function (e) {
    if (e.target !== okno) { return; }
    var r = okno.getBoundingClientRect();
    var wSrodku = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!wSrodku) { okno.close(); }
  });

  // Tab i Shift+Tab krążą wewnątrz okna.
  okno.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') { return; }
    var elementy = Array.prototype.slice.call(okno.querySelectorAll('button, a[href], iframe'));
    if (document.activeElement === iframe && !e.shiftKey) { return; }
    var pierwszy = elementy[0];
    var ostatni = elementy[elementy.length - 1];
    if (e.shiftKey && document.activeElement === pierwszy) {
      e.preventDefault();
      ostatni.focus();
    } else if (!e.shiftKey && document.activeElement === ostatni) {
      e.preventDefault();
      pierwszy.focus();
    }
  });

  okno.querySelector('.podglad__straznik').addEventListener('focus', function () {
    okno.querySelector('.podglad__przelacznik').focus();
  });

  okno.addEventListener('close', function () {
    iframe.src = 'about:blank';
    if (otwierajacy) { otwierajacy.focus(); }
  });

  window.addEventListener('resize', function () {
    if (okno.open) { dopasuj(); }
  });
})();
