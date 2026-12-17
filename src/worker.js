/**
 * Worker FitPage.
 *
 * Statyczne strony obsługuje [assets] (patrz wrangler.toml) bez zmian
 * względem dotychczasowego zachowania. Ten skrypt przejmuje wyłącznie
 * trasy /api/* (run_worker_first w wrangler.toml):
 *
 *   POST /api/potwierdz-kontakt   (brief z kontakt.html, opis niżej)
 *   POST /api/lista               (zapis na listę z produkty.html, opis przy
 *                                  handleLista)
 *
 * Wysyła przez Resend DWA niezależne maile po wypełnieniu formularza na
 * kontakt.html: podziękowanie do osoby, która wysłała brief, oraz kopię
 * całej treści briefu na kontakt@fitpage.pl (dodane 04.10.2026 — powód:
 * Formspree potrafi oznaczyć realne zgłoszenie jako spam i nie dostarczyć
 * maila, więc Resend jest teraz drugą, niezależną ścieżką dostarczenia
 * treści formularza, nie tylko potwierdzeniem dla klienta). Obie wysyłki
 * są od siebie niezależne (Promise.allSettled) — niepowodzenie jednej nie
 * blokuje drugiej. To NIE zastępuje ani nie dotyka istniejącego
 * zgłoszenia do Formspree (patrz kontakt.html/script.js) — to osobne,
 * dodatkowe maile, wywoływane w trybie fire-and-forget z JS-a strony.
 * Jeśli ten endpoint całkiem zawiedzie, zgłoszenie do Formspree i tak już
 * dotarło; użytkownik nigdy nie widzi błędu stąd.
 *
 * Endpoint jest publicznie osiągalny (wysyła prawdziwe maile na dowolny
 * podany adres), więc ma cztery niezależne warstwy ochrony: ścisły
 * Origin, honeypot (dzielony z formularzem Formspree), limit żądań na IP
 * i walidację/escapowanie pól. Żadna z nich osobno nie jest
 * rozstrzygająca, razem tworzą sensowną barierę bez blokowania realnych
 * zgłoszeń.
 */

const ALLOWED_ORIGIN = 'https://fitpage.pl';
const ADMIN_EMAIL = 'kontakt@fitpage.pl';

// Pola briefu w kopii do administratora, pogrupowane jak kroki formularza
// na kontakt.html. max = ten sam limit co maxlength w HTML (serwer sprawdza
// niezależnie). Pola wielokrotnego wyboru przychodzą już złączone przecinkiem.
const BRIEF_SECTIONS = [
  {
    title: 'Krok 1: O Tobie',
    fields: [
      { key: 'imie_nazwisko', label: 'Imię i nazwisko', max: 100 },
      { key: 'nazwa_dzialalnosci', label: 'Nazwa działalności', max: 150 },
      { key: 'email', label: 'E-mail', max: 254 },
      { key: 'telefon', label: 'Telefon', max: 20 },
      { key: 'social_media', label: 'Instagram / TikTok / Facebook', max: 300 }
    ]
  },
  {
    title: 'Krok 2: Jak pracujesz',
    fields: [
      { key: 'miasto', label: 'Miasto', max: 100 },
      { key: 'forma_zajec', label: 'Forma zajęć', max: 300 },
      { key: 'nazwa_silowni_studia', label: 'Siłownia lub studio', max: 150 },
      { key: 'dyscyplina', label: 'Dyscyplina', max: 400 },
      { key: 'specjalizacja', label: 'Specjalizacja', max: 500 },
      { key: 'specjalizacja_inne', label: 'Inna specjalizacja', max: 200 },
      { key: 'grupa_docelowa', label: 'Z kim najczęściej pracuje (grupa docelowa)', max: 2000 },
      { key: 'wyroznienie', label: 'Wyróżnik', max: 2000 }
    ]
  },
  {
    title: 'Krok 3: Oferta i kontakt',
    fields: [
      { key: 'oferta_pakiety', label: 'Oferta / pakiety', max: 2000 },
      { key: 'ceny_na_stronie', label: 'Ceny na stronie', max: 100 },
      { key: 'kontakt_klientow', label: 'Kontakt od klientów przez', max: 300 },
      { key: 'faq_klientow', label: 'Najczęstsze pytania klientów', max: 2000 }
    ]
  },
  {
    title: 'Krok 4: Materiały i termin',
    fields: [
      { key: 'materialy', label: 'Materiały, które już ma', max: 300 },
      { key: 'domena', label: 'Domena', max: 200 },
      { key: 'mail_domena', label: 'Mail na własnej domenie', max: 100 },
      { key: 'termin', label: 'Termin', max: 100 },
      { key: 'styl_strony', label: 'Styl strony', max: 100 },
      { key: 'inspiracja', label: 'Inspiracja', max: 300 },
      { key: 'wizja', label: 'Twoja wizja strony', max: 4000 },
      { key: 'zgoda_marketing', label: 'Zgoda marketingowa', max: 10 }
    ]
  }
];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/potwierdz-kontakt') {
      return handlePotwierdzKontakt(request, env);
    }
    if (url.pathname === '/api/lista') {
      return handleLista(request, env);
    }

    // run_worker_first ogranicza się do /api/*, więc w praktyce ta gałąź
    // nie powinna być osiągana dla realnych żądań — zostaje jako
    // bezpieczny fallback, nie jako główna ścieżka routingu.
    return env.ASSETS.fetch(request);
  }
};

async function handlePotwierdzKontakt(request, env) {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'method_not_allowed' }, 405);
  }

  const origin = request.headers.get('Origin');
  if (origin !== ALLOWED_ORIGIN) {
    return jsonResponse({ error: 'forbidden_origin' }, 403);
  }

  if (env.RATE_LIMITER) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.RATE_LIMITER.limit({ key: ip });
    if (!success) {
      return jsonResponse({ error: 'rate_limited' }, 429);
    }
  }

  let data;
  try {
    data = await request.json();
  } catch {
    return jsonResponse({ error: 'invalid_json' }, 400);
  }

  // Honeypot: dzieli nazwę pola z istniejącym honeypotem Formspree
  // (name="_gotcha" w kontakt.html) — script.js przekazuje jego wartość
  // tu bez zmian. Wypełnione pole = bot. Zwracamy 200 bez wysyłki,
  // żeby nie zdradzić botowi, że został złapany.
  if (typeof data.honeypot === 'string' && data.honeypot.trim() !== '') {
    return jsonResponse({ ok: true }, 200);
  }

  const imie = typeof data.imie === 'string' ? data.imie.trim() : '';
  const email = typeof data.email === 'string' ? data.email.trim().slice(0, 254) : '';

  if (!isValidImie(imie) || !email || !isValidEmail(email)) {
    return jsonResponse({ error: 'invalid_fields' }, 400);
  }

  if (!env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY nie jest ustawiony (wrangler secret put RESEND_API_KEY --name fitpage)');
    return jsonResponse({ error: 'server_misconfigured' }, 500);
  }

  // Pola pełnego briefu dla kopii do administratora — osobny obiekt od
  // imie/email powyżej (te zostają jak były, bo napędzają wyłącznie
  // podziękowanie do klienta). `data.fields` to zwykły obiekt string →
  // string zbudowany w script.js z FormData; każda wartość jest tu
  // niezależnie przycinana do limitu i stringowana, więc zły/brakujący
  // klucz nigdy nie wywraca całego żądania, tylko daje pustą wartość.
  const fields = {};
  const rawFields = (data.fields && typeof data.fields === 'object') ? data.fields : {};
  for (const section of BRIEF_SECTIONS) {
    for (const def of section.fields) {
      let raw = rawFields[def.key];
      if (Array.isArray(raw)) { raw = raw.filter((v) => typeof v === 'string').join(', '); }
      fields[def.key] = typeof raw === 'string' ? raw.trim().slice(0, def.max) : '';
    }
  }
  fields.zgoda_marketing = rawFields.zgoda_marketing ? 'Tak' : 'Nie';

  // Dwie wysyłki, całkowicie niezależne (Promise.allSettled, nie
  // Promise.all) — niepowodzenie jednej (np. Resend chwilowo nie
  // odpowiada przy drugim wywołaniu) nie może ubić tej, która już się
  // udała ani tej, która jeszcze nie wystartowała.
  const [clientResult, adminResult] = await Promise.allSettled([
    sendResendEmail(env, {
      to: [email],
      replyTo: 'kontakt@fitpage.pl',
      subject: 'Dziękujemy za zgłoszenie, FitPage',
      text: buildEmailText(imie),
      html: buildEmailHtml(imie)
    }),
    sendResendEmail(env, {
      to: [ADMIN_EMAIL],
      replyTo: email,
      subject: 'Nowy brief: ' + sanitizeHeaderValue(imie),
      text: buildAdminEmailText(fields),
      html: buildAdminEmailHtml(fields)
    })
  ]);

  const clientOk = clientResult.status === 'fulfilled' && clientResult.value.ok;
  const adminOk = adminResult.status === 'fulfilled' && adminResult.value.ok;

  if (!clientOk) {
    const reason = clientResult.status === 'rejected' ? clientResult.reason : clientResult.value.detail;
    console.error('Mail z podziękowaniem (Resend) nie powiódł się:', reason);
  }
  if (!adminOk) {
    const reason = adminResult.status === 'rejected' ? adminResult.reason : adminResult.value.detail;
    console.error('Kopia briefu do administratora (Resend) nie powiodła się:', reason);
  }

  return jsonResponse({ ok: clientOk || adminOk, client: clientOk, admin: adminOk }, (clientOk || adminOk) ? 200 : 502);
}

// ---------------------------------------------------------------------------
// POST /api/lista: zapis na listę oczekujących na pakiet szablonów Canva
// (produkty.html, 17.12.2026). Jeden mail do administratora z tematem
// „Lista: pakiet Canva”, Reply-To na adres zapisanej osoby, a po nim
// (18.12.2026) potwierdzenie do osoby z tematem „Jesteś na liście”,
// Reply-To kontakt@fitpage.pl, ten sam nadawca i wygląd co potwierdzenie
// formularza kontaktowego. Kolejno, nie równolegle: potwierdzenie idzie
// tylko wtedy, gdy zapis dotarł do administratora, żeby nikt nie dostał
// „Jesteś na liście”, kiedy zapisu nigdzie nie ma.
//
// Ochrona: Origin, honeypot, RATE_LIMITER jak w /api/potwierdz-kontakt
// (5 żądań/60 s na IP) i dodatkowo limit 3 zapisów z jednego IP na godzinę
// (listaLimitGodzinowy niżej). Ten drugi jest potrzebny, bo endpoint wysyła
// maila na podany adres, a binding [[ratelimits]] obsługuje tylko okres
// 10 albo 60 s, więc godzinowego okna nie da się nim ustawić.
//
// Przyjmuje zwykły formularz (multipart albo urlencoded), bo wysyła go
// wspólny handler formularzy w script.js (FormData + Accept: application/json),
// a bez JS przeglądarka robi natywny POST. Z JS odpowiedź to JSON, bez JS
// przekierowanie 303 na produkty.html#zapisano albo #blad-zapisu.
//
// Zgoda (osobny checkbox, wymagany) jest warunkiem zapisu: bez niej 400.
// Treść zgody i czas zapisu idą w mailu, żeby był ślad, na co i kiedy
// ktoś się zgodził.
const LISTA_ZGODA_TRESC = 'Wyrażam zgodę na otrzymanie na podany adres e-maila o premierze pakietu szablonów Canva i zniżce dla osób z listy.';
const LISTA_ZAJECIA = ['Trener personalny', 'Instruktor', 'Dietetyk', 'Studio lub siłownia', 'Inne'];
const LISTA_STYLE = ['Atlas', 'Puls', 'Lumi', 'Nurt', 'Rytm', 'Jeszcze nie wiem'];
// „Co jeszcze by Ci się przydało?” (checkboxy name="przydatne"). Wartości
// bez przecinków, bo script.js łączy zaznaczone opcje jednego pola w jeden
// ciąg po „, ”; bez JS przeglądarka wysyła je jako osobne wpisy. W mailu
// do administratora idą pełne opisy z tej mapy.
const LISTA_PRZYDATNE = {
  'Zbieranie opinii': 'Zbieranie opinii (prośby, karta QR, grafiki z opiniami)',
  'Wizytówka Google': 'Wizytówka Google (instrukcja, posty, zdjęcia)',
  'Materiały na recepcję studia': 'Materiały na recepcję studia (grafik, cennik, plakat z QR)',
  'Pakiet dla nowego klienta': 'Pakiet dla nowego klienta (powitanie, ankieta, PDF przed pierwszym treningiem)'
};

async function handleLista(request, env) {
  const wantsJson = (request.headers.get('Accept') || '').includes('application/json');
  const reply = (ok, status, error) => {
    if (wantsJson) { return jsonResponse(ok ? { ok: true } : { error }, status); }
    return Response.redirect(ALLOWED_ORIGIN + '/produkty.html' + (ok ? '#zapisano' : '#blad-zapisu'), 303);
  };

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'method_not_allowed' }, 405);
  }
  if (request.headers.get('Origin') !== ALLOWED_ORIGIN) {
    return jsonResponse({ error: 'forbidden_origin' }, 403);
  }
  if (env.RATE_LIMITER) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.RATE_LIMITER.limit({ key: ip });
    if (!success) { return reply(false, 429, 'rate_limited'); }
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return reply(false, 400, 'invalid_body');
  }
  const get = (key, max) => {
    const v = form.get(key);
    return typeof v === 'string' ? v.trim().slice(0, max) : '';
  };

  // Honeypot wypełniony = bot. Udajemy sukces, żeby go nie uczyć.
  if (get('_gotcha', 200) !== '') { return reply(true, 200); }

  const imieSurowe = typeof form.get('imie') === 'string' ? form.get('imie').trim() : '';
  if (!isValidImie(imieSurowe)) {
    return reply(false, 400, 'invalid_fields');
  }
  const imie = sanitizeHeaderValue(imieSurowe);
  const email = get('email', 254);
  const zajecie = LISTA_ZAJECIA.includes(get('zajecie', 40)) ? get('zajecie', 40) : '';
  const styl = LISTA_STYLE.includes(get('styl', 40)) ? get('styl', 40) : '';
  const zgoda = get('zgoda_lista', 10) !== '';
  const przydatne = [...new Set(form.getAll('przydatne')
    .filter((v) => typeof v === 'string')
    .flatMap((v) => v.split(','))
    .map((v) => v.trim())
    .filter((v) => Object.prototype.hasOwnProperty.call(LISTA_PRZYDATNE, v)))]
    .map((v) => LISTA_PRZYDATNE[v]);

  if (!imie || !email || !isValidEmail(email) || !zgoda) {
    return reply(false, 400, 'invalid_fields');
  }
  if (!env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY nie jest ustawiony (wrangler secret put RESEND_API_KEY --name fitpage)');
    return reply(false, 500, 'server_misconfigured');
  }
  if (!(await listaLimitGodzinowy(request))) {
    return reply(false, 429, 'rate_limited');
  }

  const kiedy = new Date().toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw' });
  const rows = [
    ['Imię', imie],
    ['E-mail', email],
    ['Czym się zajmuje', zajecie || 'nie wybrano'],
    ['Styl', styl || 'nie wybrano'],
    ['Co jeszcze by się przydało', przydatne.length ? przydatne.join('; ') : 'nie wybrano'],
    ['Zgoda', 'Tak: „' + LISTA_ZGODA_TRESC + '”'],
    ['Zapis', kiedy + ' (czas polski), formularz na fitpage.pl/produkty.html']
  ];
  const text = 'Nowy zapis na listę: pakiet szablonów Canva\n\n'
    + rows.map(([k, v]) => k + ': ' + v).join('\n')
    + '\n\nReply-To jest ustawiony na adres z formularza.';
  const html = '<!doctype html><html lang="pl"><body style="margin:0;padding:24px;background-color:#F7F3EA;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif;color:#202821;">'
    + '<p style="margin:0 0 16px;font-family:Georgia,\'Times New Roman\',serif;font-size:20px;font-weight:700;color:#1F3D2B;">Nowy zapis na listę: pakiet Canva</p>'
    + '<table role="presentation" style="border-collapse:collapse;max-width:600px;">'
    + rows.map(([k, v]) => '<tr><td style="padding:8px 16px 8px 0;border-top:1px solid rgba(31,61,43,0.12);font-size:13px;font-weight:700;color:#52594F;vertical-align:top;">' + escapeHtml(k) + '</td><td style="padding:8px 0;border-top:1px solid rgba(31,61,43,0.12);font-size:15px;">' + escapeHtml(v) + '</td></tr>').join('')
    + '</table></body></html>';

  const result = await sendResendEmail(env, {
    to: [ADMIN_EMAIL],
    replyTo: email,
    subject: 'Lista: pakiet Canva',
    text,
    html
  });
  if (!result.ok) {
    console.error('Zapis na listę (Resend) nie powiódł się:', result.detail);
    return reply(false, 502, 'send_failed');
  }

  // Zapis już jest u administratora, więc błąd potwierdzenia tylko
  // logujemy: osoba jest na liście, a ponowny zapis zdublowałby wpis.
  const potwierdzenie = await sendResendEmail(env, {
    to: [email],
    replyTo: 'kontakt@fitpage.pl',
    subject: 'Jesteś na liście',
    text: buildListaEmailText(imie),
    html: buildListaEmailHtml(imie)
  });
  if (!potwierdzenie.ok) {
    console.error('Potwierdzenie zapisu na listę (Resend) nie powiodło się:', potwierdzenie.detail);
  }
  return reply(true, 200);
}

// Max 3 zapisy z jednego IP na godzinę. Licznik w Cache API (caches.default),
// bez dodatkowych zasobów na koncie: klucz to SHA-256 z IP (samego adresu
// nie zapisujemy), wartość to liczba zapisów i początek okna. Cache jest
// lokalny dla centrum danych Cloudflare i nie jest atomowy, więc to prosty
// hamulec na spam z jednego adresu, nie twarda gwarancja. Gdy Cache API
// nie działa, zapis przechodzi (zostaje RATE_LIMITER 5/60 s).
const LISTA_LIMIT = 3;
const LISTA_OKNO_S = 3600;

async function listaLimitGodzinowy(request) {
  try {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('lista:' + ip));
    const hash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
    const key = new Request(ALLOWED_ORIGIN + '/__limit/lista/' + hash);
    const cache = caches.default;
    const now = Math.floor(Date.now() / 1000);

    let stan = { n: 0, od: now };
    const hit = await cache.match(key);
    if (hit) {
      const zapisany = await hit.json();
      if (now - zapisany.od < LISTA_OKNO_S) { stan = zapisany; }
    }
    if (stan.n >= LISTA_LIMIT) { return false; }

    stan.n += 1;
    const pozostalo = Math.max(1, LISTA_OKNO_S - (now - stan.od));
    await cache.put(key, new Response(JSON.stringify(stan), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=' + pozostalo }
    }));
    return true;
  } catch (err) {
    console.error('Limit godzinowy listy nie zadziałał:', err);
    return true;
  }
}

// Potwierdzenie zapisu na listę. Jak buildEmailText/buildEmailHtml: stały
// szablon, jedyna zmienna od użytkownika to imię (escapowane w HTML). Bez
// linków w treści, jedyny link to przycisk „FitPage” w stopce (fitpage.pl).
function buildListaEmailText(imie) {
  return 'Cześć ' + imie + ',\n\n'
    + 'dzięki za zapis. Napiszę, kiedy pakiet szablonów Canva będzie gotowy (planuję styczeń 2027). '
    + 'Jako osoba z listy dostaniesz go za 139 zł zamiast 199 zł.\n\n'
    + 'Jeśli zmienisz zdanie, odpisz na tego maila, a usunę Cię z listy.\n\n'
    + 'Kacper, FitPage';
}

function buildListaEmailHtml(imie) {
  const safeImie = escapeHtml(imie);
  const p = 'margin:0 0 16px;font-size:16px;line-height:1.6;color:#202821;';
  return `<!doctype html>
<html lang="pl">
<body style="margin:0;padding:0;background-color:#F7F3EA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F7F3EA;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width:480px;border-collapse:collapse;">
          <tr>
            <td style="background-color:#FBF8F0;border:1px solid rgba(31,61,43,0.16);border-bottom:none;border-radius:14px 14px 0 0;padding:32px;">
              <p style="margin:0 0 20px;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:#1F3D2B;">FitPage</p>
              <p style="${p}">Cześć ${safeImie},</p>
              <p style="${p}">dzięki za zapis. Napiszę, kiedy pakiet szablonów Canva będzie gotowy (planuję styczeń&nbsp;2027). Jako osoba z&nbsp;listy dostaniesz go za 139&nbsp;zł zamiast 199&nbsp;zł.</p>
              <p style="${p}">Jeśli zmienisz zdanie, odpisz na tego maila, a&nbsp;usunę Cię z&nbsp;listy.</p>
              <p style="margin:0;font-size:16px;line-height:1.6;color:#202821;">Kacper, FitPage</p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#16211B;border-radius:0 0 14px 14px;padding:20px 32px;text-align:center;">
              <a href="https://fitpage.pl" style="display:inline-block;padding:10px 22px;border:1px solid rgba(251,248,240,0.5);border-radius:8px;font-size:14px;font-weight:700;line-height:1.2;color:#FBF8F0;text-decoration:none;">FitPage</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// Jedno wywołanie Resend API, dzielone przez oba maile (client/admin) —
// różni je tylko adresat, Reply-To, temat i treść, więc sama mechanika
// wysyłki (fetch, nagłówki, obsługa błędu) nie powinna być duplikowana.
// Zwraca { ok, detail } zamiast rzucać, żeby Promise.allSettled wyżej
// zawsze trafiał w gałąź "fulfilled" dla zwykłego odrzucenia przez
// Resend (błąd sieci to inna sprawa — ten faktycznie przechodzi przez
// catch niżej i trafia do "rejected", co i tak obsługujemy tak samo).
async function sendResendEmail(env, { to, replyTo, subject, text, html }) {
  let res;
  try {
    res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'FitPage <kontakt@fitpage.pl>',
        to,
        reply_to: replyTo,
        subject,
        text,
        html
      })
    });
  } catch (err) {
    return { ok: false, detail: err };
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    return { ok: false, detail: res.status + ' ' + detail };
  }

  return { ok: true, detail: null };
}

// Usuwa znaki nowej linii z wartości, która trafia do nagłówka maila
// (temat) — bez tego ktoś mógłby wkleić do pola "imię i nazwisko" znak
// nowej linii i dopisać sobie dodatkowe nagłówki e-mail (header
// injection). Pole w HTML to zwykły <input> jednoliniowy, więc w
// praktyce przeglądarka tego nie wyśle, ale endpoint przyjmuje surowy
// JSON i nie ufa, że żądanie zawsze przyszło z tego formularza.
function sanitizeHeaderValue(value) {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

// Świadomie luźna walidacja (RFC 5322 jest dużo szersze) — wystarczy
// odsiać oczywiste literówki/śmieci, resztę i tak zweryfikuje odbiorca
// poczty. Pole email w kontakt.html ma już walidację HTML5
// (type="email") po stronie przeglądarki; to jest druga, niezależna
// warstwa po stronie serwera.
// Imię trafia do treści maila wysyłanego na adres podany w formularzu
// (potwierdzenie kontaktu i zapisu na listę), więc nie może nieść linku
// ani znaczników: max 40 znaków, bez „http”, „www”, „@”, „<”, „>”
// (wielkość liter bez znaczenia). Ten sam warunek jest w polach
// formularzy (atrybut pattern, kontakt.html i produkty.html). W HTML maila
// imię i tak przechodzi przez escapeHtml.
function isValidImie(imie) {
  return typeof imie === 'string'
    && imie.length > 0
    && imie.length <= 40
    && !/http|www|[@<>]/i.test(imie);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Stały szablon — jedyna zmienna od użytkownika to imię (samo escapowane
// w wersji HTML), nic więcej z danych wejściowych nie trafia do treści
// maila.
function buildEmailText(imie) {
  return 'Cześć ' + imie + ',\n\n'
    + 'Dziękujemy za zgłoszenie przez formularz kontaktowy na fitpage.pl. '
    + 'Odezwę się w ciągu 24 godzin roboczych z propozycją zakresu i wyceną.\n\n'
    + 'Pozdrawiam,\n'
    + 'Kacper, FitPage';
}

// Wygląd świadomie odwzorowuje realną paletę strony (DESIGN.md): kremowy
// canvas #F7F3EA na zewnątrz, karta w Ivory #FBF8F0 z hairline borderem
// (fill jest prawie niewidoczny, obrys robi kształt, ten sam wzorzec co
// karty na stronie), Bottle Green #1F3D2B jako jedyny akcent na
// wordmarku. Stopka to Pine Black #16211B + Ivory przy 0.72 opacity,
// dokładnie ta sama para co stopka na żywej stronie (jedyna świadomie
// ciemna powierzchnia w całym systemie) — ta sama fraza co realny
// copyright w stopce (`© FitPage: strony internetowe dla trenerów
// personalnych.`), żeby mail czytał się jak część tej samej marki, nie
// osobny szablon. Wordmark w serif (Georgia/Times New Roman) zamiast
// Fraunces ze strony — webfonty nie ładują się niezawodnie w klientach
// poczty, ale serif sam w sobie niesie to samo skojarzenie co na stronie
// (nagłówki = poważny display serif, treść = neutralny sans-serif).
function buildEmailHtml(imie) {
  const safeImie = escapeHtml(imie);
  return `<!doctype html>
<html lang="pl">
<body style="margin:0;padding:0;background-color:#F7F3EA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F7F3EA;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width:480px;border-collapse:collapse;">
          <tr>
            <td style="background-color:#FBF8F0;border:1px solid rgba(31,61,43,0.16);border-bottom:none;border-radius:14px 14px 0 0;padding:32px;">
              <p style="margin:0 0 20px;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:#1F3D2B;">FitPage</p>
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#202821;">Cześć ${safeImie},</p>
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#202821;">Dziękujemy za zgłoszenie przez formularz kontaktowy na fitpage.pl. Odezwę się w ciągu 24 godzin roboczych z propozycją zakresu i wyceną.</p>
              <p style="margin:0;font-size:16px;line-height:1.6;color:#202821;">Pozdrawiam,<br>Kacper, FitPage</p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#16211B;border-radius:0 0 14px 14px;padding:20px 32px;text-align:center;">
              <a href="https://fitpage.pl" style="display:inline-block;padding:10px 22px;border:1px solid rgba(251,248,240,0.5);border-radius:8px;font-size:14px;font-weight:700;line-height:1.2;color:#FBF8F0;text-decoration:none;">FitPage</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// Kopia briefu do administratora: sekcje jak kroki formularza, puste pola pominięte.
function filledSections(fields) {
  return BRIEF_SECTIONS
    .map((section) => ({
      title: section.title,
      rows: section.fields.filter((def) => fields[def.key]).map((def) => ({ label: def.label, value: fields[def.key] }))
    }))
    .filter((section) => section.rows.length);
}

function buildAdminEmailText(fields) {
  const lines = ['Nowy brief z formularza kontaktowego fitpage.pl'];
  for (const section of filledSections(fields)) {
    lines.push('', section.title.toUpperCase());
    for (const row of section.rows) {
      lines.push(row.label + ': ' + row.value);
    }
  }
  lines.push('');
  lines.push('Odpowiedz bezpośrednio na tego maila (Reply-To ustawiony na adres z formularza).');
  return lines.join('\n');
}

function buildAdminEmailHtml(fields) {
  const cell = 'border-top:1px solid rgba(31,61,43,0.12);';
  const sections = filledSections(fields).map(function (section) {
    const heading = '<tr><td colspan="2" style="padding:22px 0 8px;font-family:Georgia,\'Times New Roman\',serif;font-size:17px;font-weight:700;color:#1F3D2B;">' + escapeHtml(section.title) + '</td></tr>';
    const rows = section.rows.map(function (row) {
      return '<tr>'
        + '<td style="padding:10px 0;' + cell + 'font-size:13px;font-weight:700;color:#52594F;vertical-align:top;width:38%;">' + escapeHtml(row.label) + '</td>'
        + '<td style="padding:10px 0 10px 16px;' + cell + 'font-size:15px;line-height:1.5;color:#202821;">' + escapeHtmlMultiline(row.value) + '</td>'
        + '</tr>';
    }).join('');
    return heading + rows;
  }).join('');

  return `<!doctype html>
<html lang="pl">
<body style="margin:0;padding:0;background-color:#F7F3EA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F7F3EA;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width:600px;border-collapse:collapse;">
          <tr>
            <td style="background-color:#FBF8F0;border:1px solid rgba(31,61,43,0.16);border-bottom:none;border-radius:14px 14px 0 0;padding:32px;">
              <p style="margin:0 0 20px;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:#1F3D2B;">FitPage</p>
              <p style="margin:0 0 4px;font-size:16px;line-height:1.6;color:#202821;">Nowy brief z formularza kontaktowego fitpage.pl. Reply-To tego maila jest ustawiony na adres z formularza, więc możesz odpowiedzieć bezpośrednio.</p>
              <table role="presentation" width="100%" style="border-collapse:collapse;">
                ${sections}
              </table>
            </td>
          </tr>
          <tr>
            <td style="background-color:#16211B;border-radius:0 0 14px 14px;padding:20px 32px;text-align:center;">
              <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#FBF8F0;">FitPage</p>
              <p style="margin:0;font-size:12px;line-height:1.5;color:rgba(251,248,240,0.72);">Strony internetowe dla trenerów personalnych</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Jak escapeHtml, plus zamiana znaków nowej linii na <br> — pola
// textarea (specjalizacja, oferta/pakiety, wizja...) mogą być
// wielowierszowe, zwykły escapeHtml zostawiłby je jako jeden zbity akapit
// w HTML. Zamiana PO escapowaniu, nie przed — inaczej <br> same
// zostałyby escapowane na &lt;br&gt;.
function escapeHtmlMultiline(str) {
  return escapeHtml(str).replace(/\n/g, '<br>');
}

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
