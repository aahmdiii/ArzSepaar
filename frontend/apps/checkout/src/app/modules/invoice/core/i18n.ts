// 9-language dictionaries for the redesigned invoice page (coin & network picker; fr, pt added 2026-10/11).
// Strings copied verbatim from the approved demo (en/ru inline dictionaries) and
// the es/pl/hi/vi/id translation exports. Demo-only literals (sample order
// description, mock "payment created" alert) are intentionally not part of the
// page and were not carried over. Same localStorage key ('i18n') as the payment
// page so the language choice is shared across checkout screens.

export type Lang = 'en' | 'ru' | 'es' | 'fr' | 'pt' | 'pl' | 'hi' | 'vi' | 'id';

export const SUPPORTED: Lang[] = ['en', 'ru', 'es', 'fr', 'pt', 'pl', 'hi', 'vi', 'id'];

export const LANGS: { code: Lang; native: string }[] = [
  { code: 'en', native: 'English' },
  { code: 'ru', native: 'Русский' },
  { code: 'es', native: 'Español' },
  { code: 'fr', native: 'Français' },
  { code: 'pt', native: 'Português' },
  { code: 'pl', native: 'Polski' },
  { code: 'hi', native: 'हिन्दी' },
  { code: 'vi', native: 'Tiếng Việt' },
  { code: 'id', native: 'Bahasa Indonesia' },
];

export interface Dict {
  to_pay: string;
  order: string;
  step1: string;
  step2: string;
  back: string;
  /** [popular, stablecoins, all] */
  tabs: string[];
  search_ph: string;
  /** Plural forms for the "N networks" badge: 1 form / 2 forms (one, other) / 3 forms (one, few, many). */
  nets_forms: string[];
  /** Template with {s}, e.g. "≈ {s} min". */
  speed: string;
  /** Template with {coin}, e.g. "Continue to payment · {coin}". */
  cta: string;
  cta_wait: string;
  cta_hint: string;
  /** Template with {q}. */
  empty: string;
  empty_btn: string;
  /** [privacy, terms, help] */
  nav: string[];
}

/** Interpolate {token} placeholders; unknown tokens are left as-is (demo `fmt`). */
export function fmt(s: string, vars: Record<string, string | number>): string {
  return String(s).replace(/\{(\w+)\}/g, (m, k: string) =>
    vars[k] != null ? String(vars[k]) : m
  );
}

/**
 * Pluralized "{n} networks" badge (demo `netsBadge`):
 * 1 form — language without numeric forms; 3 forms — ru/pl (one/few/many);
 * otherwise one/other.
 */
export function netsBadge(t: Dict, n: number): string {
  const f = t.nets_forms;
  let idx: number;
  if (f.length === 1) idx = 0;
  else if (f.length === 3) {
    const m10 = n % 10;
    const m100 = n % 100;
    idx =
      m10 === 1 && m100 !== 11
        ? 0
        : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)
          ? 1
          : 2;
  } else idx = n === 1 ? 0 : 1;
  return fmt(f[idx], { n });
}

export function detectLang(): Lang {
  const l = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return (SUPPORTED as string[]).includes(l) ? (l as Lang) : 'en';
}

export function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem('i18n');
    if (saved && (SUPPORTED as string[]).includes(saved)) return saved as Lang;
  } catch {
    /* localStorage unavailable */
  }
  return detectLang();
}

export function persistLang(code: Lang): void {
  try {
    localStorage.setItem('i18n', code);
  } catch {
    /* localStorage unavailable */
  }
}

export const DICTS: Record<Lang, Dict> = {
  en: {
    to_pay: 'Amount due',
    order: 'Order',
    step1: 'Choose a coin',
    step2: 'Choose a network',
    back: 'Back to coins',
    tabs: ['Popular', 'Stablecoins', 'All'],
    search_ph: 'Search: BTC, USDT…',
    nets_forms: ['{n} network', '{n} networks'],
    speed: '≈ {s} min',
    cta: 'Continue to payment · {coin}',
    cta_wait: 'Creating payment…',
    cta_hint: 'Address and exact amount come next. The rate is locked when the payment is created.',
    empty: 'Nothing found for “{q}”',
    empty_btn: 'Show all coins',
    nav: ['Privacy', 'Terms', 'Help'],
  },
  ru: {
    to_pay: 'К оплате',
    order: 'Заказ',
    step1: 'Выберите монету',
    step2: 'Выберите сеть',
    back: 'К монетам',
    tabs: ['Популярные', 'Стейблкоины', 'Все'],
    search_ph: 'Поиск: BTC, USDT…',
    nets_forms: ['{n} сеть', '{n} сети', '{n} сетей'],
    speed: '≈ {s} мин',
    cta: 'Перейти к оплате · {coin}',
    cta_wait: 'Создаём платёж…',
    cta_hint: 'Адрес и точная сумма — на следующем шаге. Курс фиксируется при создании платежа.',
    empty: 'Ничего не найдено по запросу «{q}»',
    empty_btn: 'Показать все монеты',
    nav: ['Политика', 'Условия', 'Помощь'],
  },
  es: {
    to_pay: 'Importe a pagar',
    order: 'Pedido',
    step1: 'Elige una moneda',
    step2: 'Elige una red',
    back: 'Volver a las monedas',
    tabs: ['Populares', 'Stablecoins', 'Todas'],
    search_ph: 'Buscar: BTC, USDT…',
    nets_forms: ['{n} red', '{n} redes'],
    speed: '≈ {s} min',
    cta: 'Continuar al pago · {coin}',
    cta_wait: 'Creando el pago…',
    cta_hint: 'A continuación verás la dirección y el importe exacto. El tipo de cambio se bloquea al crear el pago.',
    empty: 'No hay resultados para «{q}»',
    empty_btn: 'Mostrar todas las monedas',
    nav: ['Privacidad', 'Condiciones', 'Ayuda'],
  },
  fr: {
    to_pay: 'Montant à payer',
    order: 'Commande',
    step1: 'Choisissez une cryptomonnaie',
    step2: 'Choisissez un réseau',
    back: 'Retour aux cryptomonnaies',
    tabs: ['Populaires', 'Stablecoins', 'Toutes'],
    search_ph: 'Rechercher : BTC, USDT…',
    nets_forms: ['{n} réseau', '{n} réseaux'],
    speed: '≈ {s} min',
    cta: 'Passer au paiement · {coin}',
    cta_wait: 'Création du paiement…',
    cta_hint: 'L\'adresse et le montant exact s\'afficheront à l\'étape suivante. Le taux est verrouillé à la création du paiement.',
    empty: 'Aucun résultat pour « {q} »',
    empty_btn: 'Afficher toutes les cryptomonnaies',
    nav: ['Confidentialité', 'Conditions', 'Aide'],
  },
  pt: {
    to_pay: 'Montante a pagar',
    order: 'Encomenda',
    step1: 'Escolha uma criptomoeda',
    step2: 'Escolha uma rede',
    back: 'Voltar às criptomoedas',
    tabs: ['Populares', 'Stablecoins', 'Todas'],
    search_ph: 'Pesquisar: BTC, USDT…',
    nets_forms: ['{n} rede', '{n} redes'],
    speed: '≈ {s} min',
    cta: 'Continuar para o pagamento · {coin}',
    cta_wait: 'A criar o pagamento…',
    cta_hint: 'O endereço e o montante exato aparecem no passo seguinte. A taxa de câmbio fica bloqueada quando o pagamento é criado.',
    empty: 'Sem resultados para «{q}»',
    empty_btn: 'Mostrar todas as criptomoedas',
    nav: ['Privacidade', 'Termos', 'Ajuda'],
  },
  pl: {
    to_pay: 'Do zapłaty',
    order: 'Zamówienie',
    step1: 'Wybierz monetę',
    step2: 'Wybierz sieć',
    back: 'Wróć do monet',
    tabs: ['Popularne', 'Stablecoiny', 'Wszystkie'],
    search_ph: 'Szukaj: BTC, USDT…',
    nets_forms: ['{n} sieć', '{n} sieci', '{n} sieci'],
    speed: '≈ {s} min',
    cta: 'Przejdź do płatności · {coin}',
    cta_wait: 'Tworzenie płatności…',
    cta_hint: 'Adres i dokładna kwota pojawią się w następnym kroku. Kurs zostaje zablokowany w momencie utworzenia płatności.',
    empty: 'Brak wyników dla „{q}”',
    empty_btn: 'Pokaż wszystkie monety',
    nav: ['Prywatność', 'Regulamin', 'Pomoc'],
  },
  hi: {
    to_pay: 'देय राशि',
    order: 'ऑर्डर',
    step1: 'कॉइन चुनें',
    step2: 'नेटवर्क चुनें',
    back: 'कॉइन्स पर वापस जाएँ',
    tabs: ['लोकप्रिय', 'स्टेबलकॉइन्स', 'सभी'],
    search_ph: 'खोजें: BTC, USDT…',
    nets_forms: ['{n} नेटवर्क', '{n} नेटवर्क'],
    speed: '≈ {s} मिनट',
    cta: 'भुगतान के लिए आगे बढ़ें · {coin}',
    cta_wait: 'भुगतान बनाया जा रहा है…',
    cta_hint: 'पता और सटीक राशि अगले चरण में मिलेंगे। भुगतान बनते ही दर लॉक हो जाती है।',
    empty: '“{q}” के लिए कुछ नहीं मिला',
    empty_btn: 'सभी कॉइन्स दिखाएँ',
    nav: ['गोपनीयता', 'शर्तें', 'सहायता'],
  },
  vi: {
    to_pay: 'Số tiền cần thanh toán',
    order: 'Đơn hàng',
    step1: 'Chọn đồng coin',
    step2: 'Chọn mạng',
    back: 'Quay lại danh sách coin',
    tabs: ['Phổ biến', 'Stablecoin', 'Tất cả'],
    search_ph: 'Tìm kiếm: BTC, USDT…',
    nets_forms: ['{n} mạng'],
    speed: '≈ {s} phút',
    cta: 'Tiếp tục thanh toán · {coin}',
    cta_wait: 'Đang tạo thanh toán…',
    cta_hint: 'Địa chỉ và số tiền chính xác sẽ hiển thị ở bước tiếp theo. Tỷ giá được khóa khi thanh toán được tạo.',
    empty: 'Không tìm thấy kết quả cho “{q}”',
    empty_btn: 'Hiện tất cả coin',
    nav: ['Quyền riêng tư', 'Điều khoản', 'Trợ giúp'],
  },
  id: {
    to_pay: 'Total tagihan',
    order: 'Pesanan',
    step1: 'Pilih koin',
    step2: 'Pilih jaringan',
    back: 'Kembali ke daftar koin',
    tabs: ['Populer', 'Stablecoin', 'Semua'],
    search_ph: 'Cari: BTC, USDT…',
    nets_forms: ['{n} jaringan'],
    speed: '≈ {s} mnt',
    cta: 'Lanjut ke pembayaran · {coin}',
    cta_wait: 'Membuat pembayaran…',
    cta_hint: 'Alamat dan jumlah pastinya akan ditampilkan setelah ini. Kurs dikunci saat pembayaran dibuat.',
    empty: 'Tidak ada hasil untuk “{q}”',
    empty_btn: 'Tampilkan semua koin',
    nav: ['Privasi', 'Ketentuan', 'Bantuan'],
  },
};

export function dictFor(lang: Lang): Dict {
  return DICTS[lang] || DICTS.en;
}
