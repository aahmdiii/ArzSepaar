// 9-language dictionaries for the checkout payment page redesign (fr, pt added 2026-10/11).
// Strings copied verbatim from the approved demo (en/ru) and the es/pl/hi/vi/id
// translation exports; payment-specific literals were replaced with
// {amount} {coin} {shop} {std} {netfull} tokens that are interpolated at render
// time (see interpolate() below). This file is the source of truth — edit the
// dictionary strings here directly.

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
  to_pay: string; usd: string; addr_label: string;
  copy_addr: string; copy_amt: string; copied: string;
  warn: string[];
  timer_label: string; live: string;
  steps: string[][];
  ord_shop: string; ord_num: string; ord_desc: string; ord_id: string;
  faq1_q: string; faq1_a: string; faq2_q: string; faq2_a: string;
  bd_q: string; bd_base: string; bd_extra: string; bd_total: string; bd_covered: string;
  nav: string[];
  s_confirm_t: string; s_confirm_b: string;
  s_done_t: string; s_done_b: string; s_done_btn: string; s_done_auto: string;
  s_exp_t: string; s_exp_b: string; s_exp_btn: string;
  s_nf_t: string; s_nf_b: string; s_nf_btn: string;
  r_amount: string; r_addr: string; r_net: string;
  step_exp: string;
  s_done_b0: string; s_res_t: string;
  s_under_t: string; s_under_b: string; s_over_t: string; s_over_b: string;
  s_multi_t: string; s_multi_b: string; s_late_t: string; s_late_b: string;
  fin_q: string; fin_invoice: string; fin_paid: string; fin_under: string; fin_over: string;
  fin_fee: string; fin_comm: string; fin_fees: string; fin_credited: string;
  fin_by_payer: string; fin_by_shop: string;
  step_under: string; step_over: string; step_late: string; step_multi: string;
  sup_btn: string; sup_short: string; sup_title: string; sup_sub: string; sup_or: string;
  sup_email_l: string; sup_email_ph: string; sup_msg_l: string; sup_msg_ph: string; sup_send: string;
  sup_sent_t: string; sup_sent_b: string; sup_ref: string; sup_sent_tg: string;
  sup_close: string;
}

/** Runtime payment values substituted into tokenized dictionary strings. */
export interface PayView {
  amount: string;
  /** Actually received amount (empty when the gateway doesn't report it). */
  received: string;
  /** Absolute difference between invoice and received amounts. */
  diff: string;
  coin: string;
  shop: string;
  network: string;
  std: string;
  netfull: string;
}

export function interpolate(s: string, v: PayView): string {
  return s
    .replace(/\{amount\}/g, v.amount)
    .replace(/\{received\}/g, v.received)
    .replace(/\{diff\}/g, v.diff)
    .replace(/\{coin\}/g, v.coin)
    .replace(/\{shop\}/g, v.shop)
    .replace(/\{netfull\}/g, v.netfull)
    .replace(/\{network\}/g, v.network)
    .replace(/\{std\}/g, v.std);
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
  "en": {
    "to_pay": "Amount due",
    "usd": "≈ $",
    "addr_label": "Wallet address · {std} network only",
    "copy_addr": "Copy address",
    "copy_amt": "Copy amount",
    "copied": "Copied",
    "timer_label": "Address is valid for",
    "live": "Status updates automatically",
    "ord_shop": "Shop",
    "ord_num": "Order",
    "ord_desc": "Description",
    "ord_id": "Payment ID",
    "faq1_q": "How do I pay from a wallet?",
    "faq1_a": "Open your wallet → “Send” → paste the address (or scan the QR) → enter the exact amount → pick the {std} network → confirm.",
    "faq2_q": "How long until it settles?",
    "faq2_a": "On {std} — usually 1–3 minutes after sending. This page refreshes itself, feel free to keep it open. In some cases crediting can take up to 2 hours.",
    "bd_q": "What does this amount include?",
    "bd_base": "Subtotal",
    "bd_extra": "Service fee",
    "bd_total": "Total",
    "bd_covered": "All fees — network and service — are covered by the shop. No extra charges.",
    "s_confirm_t": "Payment detected",
    "s_confirm_b": "Your transaction was found on-chain. Waiting for confirmations — on <b>{std}</b> this usually takes 1–3 minutes. The page updates automatically.",
    "s_done_t": "Paid!",
    "s_done_b": "<b>{received} {coin}</b> received. {shop} has been notified.",
    "s_done_btn": "Back to the shop",
    "s_done_auto": "Returning automatically in 5 seconds",
    "s_exp_t": "Time expired",
    "s_exp_b": "This address is no longer valid. If you <b>already sent</b> the funds — they are not lost: the payment will be processed; contact the shop with any questions.",
    "s_exp_btn": "Create a new invoice",
    "s_nf_t": "Payment not found",
    "s_nf_b": "The link is outdated or mistyped. Check the address from your email or go back to the shop and start over.",
    "s_nf_btn": "Back to shop",
    "r_amount": "Amount",
    "r_addr": "Address",
    "r_net": "Network",
    "step_exp": "Payment did not arrive",
    "s_done_b0": "Payment received. {shop} has been notified.",
    "s_res_t": "Payment processed",
    "s_under_t": "Paid, but not in full",
    "s_under_b": "Only <b>{received} of {amount} {coin}</b> arrived — <b>{diff} {coin}</b> short. {shop} has been notified; contact the shop to settle the difference.",
    "s_over_t": "Paid with an overpayment",
    "s_over_b": "<b>{received} {coin}</b> received — <b>{diff} {coin}</b> more than the invoice ({amount} {coin}). {shop} has been notified; contact the shop about the difference.",
    "s_multi_t": "Paid in several transfers",
    "s_multi_b": "<b>{received} {coin}</b> received in total (invoice: {amount} {coin}). {shop} has been notified.",
    "s_late_t": "Payment arrived late",
    "s_late_b": "<b>{received} {coin}</b> arrived after the invoice expired (invoice: {amount} {coin}). {shop} has been notified — if your order is not confirmed, contact the shop.",
    "fin_q": "Payment summary",
    "fin_invoice": "Invoice amount",
    "fin_paid": "Paid",
    "fin_under": "Underpaid by",
    "fin_over": "Overpaid by",
    "fin_fee": "Network fee",
    "fin_comm": "ArzSepaar fee",
    "fin_fees": "Network and ArzSepaar fees",
    "fin_credited": "Credited to the shop",
    "fin_by_payer": "included in the invoice",
    "fin_by_shop": "paid by the shop",
    "step_under": "Less than the invoice amount received",
    "step_over": "More than the invoice amount received",
    "step_late": "Arrived after the invoice expired",
    "step_multi": "Received in several transfers",
    "sup_btn": "Contact support",
    "sup_short": "Support",
    "sup_title": "ArzSepaar Support",
    "sup_sub": "Your payment details are attached automatically — nothing to look up.",
    "sup_or": "or write to us here",
    "sup_email_l": "Email for the reply",
    "sup_email_ph": "you@example.com",
    "sup_msg_l": "Describe the issue",
    "sup_msg_ph": "E.g.: I sent the transfer 20 minutes ago and the status has not changed…",
    "sup_send": "Send request",
    "sup_sent_t": "Request sent",
    "sup_sent_b": "We will reply to your email. In Telegram the dialog continues under the same request number.",
    "sup_ref": "Request #",
    "sup_sent_tg": "Continue in Telegram",
    "sup_close": "Close",
    "warn": [
      "Send exactly <b>{amount} {coin}</b> in a single transfer — otherwise the payment arrives incomplete.",
      "<b>{netfull}</b> only. Funds sent on another network will be lost.",
      "This address accepts <b>{coin}</b> only — any other coin, even the network's own, cannot be recovered.",
      "This address is single-use — do not send to it again after paying."
    ],
    "steps": [
      [
        "Awaiting payment",
        "Send the transfer from your wallet"
      ],
      [
        "Payment detected",
        "Transaction found on-chain"
      ],
      [
        "Network confirmation",
        "{std} — usually 1–3 minutes"
      ],
      [
        "Settled",
        "The shop has received your payment"
      ]
    ],
    "nav": [
      "Privacy",
      "Terms",
      "Help"
    ]
  },
  "ru": {
    "to_pay": "К оплате",
    "usd": "≈ $",
    "addr_label": "Адрес кошелька · только сеть {std}",
    "copy_addr": "Копировать адрес",
    "copy_amt": "Копировать сумму",
    "copied": "Скопировано",
    "timer_label": "Адрес действителен ещё",
    "live": "Статус обновляется автоматически",
    "ord_shop": "Магазин",
    "ord_num": "Заказ",
    "ord_desc": "Описание",
    "ord_id": "ID платежа",
    "faq1_q": "Как оплатить из кошелька?",
    "faq1_a": "Откройте свой кошелёк → «Отправить» → вставьте адрес (или отсканируйте QR) → укажите точную сумму → выберите сеть {std} → подтвердите.",
    "faq2_q": "Сколько ждать зачисления?",
    "faq2_a": "Для сети {std} — обычно 1–3 минуты после отправки. Страница обновится сама, её можно оставить открытой. В некоторых случаях зачисление может занять до 2 часов.",
    "bd_q": "Из чего складывается сумма?",
    "bd_base": "Стоимость",
    "bd_extra": "Комиссия сервиса",
    "bd_total": "Всего",
    "bd_covered": "Все комиссии — сети и сервиса — берёт на себя магазин. Доплачивать ничего не нужно.",
    "s_confirm_t": "Платёж обнаружен",
    "s_confirm_b": "Транзакция найдена в сети. Ждём подтверждения — для <b>{std}</b> это обычно 1–3 минуты. Страница обновится автоматически.",
    "s_done_t": "Оплачено!",
    "s_done_b": "<b>{received} {coin}</b> получены. Магазин {shop} уведомлён о платеже.",
    "s_done_btn": "Вернуться в магазин",
    "s_done_auto": "Автовозврат через 5 секунд",
    "s_exp_t": "Время истекло",
    "s_exp_b": "Срок действия адреса закончился. Если вы <b>уже отправили</b> средства — они не потеряны: платёж будет обработан, свяжитесь с магазином при вопросах.",
    "s_exp_btn": "Создать новый счёт",
    "s_nf_t": "Платёж не найден",
    "s_nf_b": "Ссылка устарела или указана с ошибкой. Проверьте адрес из письма или вернитесь в магазин и создайте оплату заново.",
    "s_nf_btn": "В магазин",
    "r_amount": "Сумма",
    "r_addr": "Адрес",
    "r_net": "Сеть",
    "step_exp": "Платёж не поступил",
    "s_done_b0": "Платёж получен. Магазин {shop} уведомлён.",
    "s_res_t": "Платёж обработан",
    "s_under_t": "Платёж недоплачен",
    "s_under_b": "Платёж прошёл, но не полностью: получено <b>{received} из {amount} {coin}</b>, не хватает <b>{diff} {coin}</b>. Магазин {shop} уведомлён — по поводу разницы свяжитесь с магазином.",
    "s_over_t": "Оплачено с переплатой",
    "s_over_b": "Получено <b>{received} {coin}</b> — на <b>{diff} {coin}</b> больше суммы счёта ({amount} {coin}). Магазин {shop} уведомлён — по поводу разницы свяжитесь с магазином.",
    "s_multi_t": "Оплачено несколькими переводами",
    "s_multi_b": "Всего получено <b>{received} {coin}</b> (сумма счёта — {amount} {coin}). Магазин {shop} уведомлён.",
    "s_late_t": "Оплата пришла с опозданием",
    "s_late_b": "<b>{received} {coin}</b> поступили после истечения времени счёта (сумма счёта — {amount} {coin}). Магазин {shop} уведомлён — если заказ не подтвердится, свяжитесь с магазином.",
    "fin_q": "Итог платежа",
    "fin_invoice": "Сумма счёта",
    "fin_paid": "Оплачено",
    "fin_under": "Недоплата",
    "fin_over": "Переплата",
    "fin_fee": "Комиссия сети",
    "fin_comm": "Комиссия ArzSepaar",
    "fin_fees": "Комиссии сети и ArzSepaar",
    "fin_credited": "Зачислено магазину",
    "fin_by_payer": "включена в счёт",
    "fin_by_shop": "за счёт магазина",
    "step_under": "Получено меньше суммы счёта",
    "step_over": "Получено больше суммы счёта",
    "step_late": "Пришло после истечения срока",
    "step_multi": "Получено несколькими переводами",
    "sup_btn": "Связаться с поддержкой",
    "sup_short": "Поддержка",
    "sup_title": "Поддержка ArzSepaar",
    "sup_sub": "Данные платежа приложатся к обращению автоматически — ничего искать не нужно.",
    "sup_or": "или напишите здесь",
    "sup_email_l": "Email для ответа",
    "sup_email_ph": "you@example.com",
    "sup_msg_l": "Опишите проблему",
    "sup_msg_ph": "Например: отправил перевод 20 минут назад, статус не меняется…",
    "sup_send": "Отправить обращение",
    "sup_sent_t": "Обращение отправлено",
    "sup_sent_b": "Ответим на указанный email. В Telegram диалог продолжится с этим же номером обращения.",
    "sup_ref": "Обращение №",
    "sup_sent_tg": "Продолжить в Telegram",
    "sup_close": "Закрыть",
    "warn": [
      "Отправьте ровно <b>{amount} {coin}</b> одним переводом — иначе платёж придёт как неполный.",
      "Только сеть <b>{netfull}</b>. Перевод в другой сети будет утерян.",
      "Этот адрес принимает только <b>{coin}</b> — любая другая монета, включая нативную монету сети, не будет зачислена и не восстанавливается.",
      "Адрес одноразовый — не отправляйте на него повторно после оплаты."
    ],
    "steps": [
      [
        "Ожидание оплаты",
        "Отправьте перевод из своего кошелька"
      ],
      [
        "Платёж обнаружен",
        "Транзакция найдена в сети"
      ],
      [
        "Подтверждение сети",
        "{std} — обычно 1–3 минуты"
      ],
      [
        "Зачислено",
        "Магазин получил оплату"
      ]
    ],
    "nav": [
      "Политика",
      "Условия",
      "Помощь"
    ]
  },
  "es": {
    "to_pay": "Importe a pagar",
    "usd": "≈ $",
    "addr_label": "Dirección de la wallet · solo red {std}",
    "copy_addr": "Copiar dirección",
    "copy_amt": "Copiar importe",
    "copied": "Copiado",
    "timer_label": "La dirección es válida durante",
    "live": "El estado se actualiza automáticamente",
    "ord_shop": "Tienda",
    "ord_num": "Pedido",
    "ord_desc": "Descripción",
    "ord_id": "ID de pago",
    "faq1_q": "¿Cómo pago desde una wallet?",
    "faq1_a": "Abre tu wallet → «Enviar» → pega la dirección (o escanea el QR) → introduce el importe exacto → elige la red {std} → confirma.",
    "faq2_q": "¿Cuánto tarda en liquidarse?",
    "faq2_a": "En {std}, normalmente 1–3 minutos tras el envío. Esta página se actualiza sola, puedes dejarla abierta. En algunos casos, el abono puede tardar hasta 2 horas.",
    "bd_q": "¿Qué incluye este importe?",
    "bd_base": "Subtotal",
    "bd_extra": "Comisión del servicio",
    "bd_total": "Total",
    "bd_covered": "Todas las comisiones —de red y de servicio— las asume la tienda. No hay cargos adicionales.",
    "s_confirm_t": "Pago detectado",
    "s_confirm_b": "Tu transacción se ha encontrado en la cadena. Esperando confirmaciones; en <b>{std}</b> esto suele tardar 1–3 minutos. La página se actualiza automáticamente.",
    "s_done_t": "¡Pagado!",
    "s_done_b": "<b>{received} {coin}</b> recibidos. Se ha notificado a {shop}.",
    "s_done_btn": "Volver a la tienda",
    "s_done_auto": "Volviendo automáticamente en 5 segundos",
    "s_exp_t": "Tiempo agotado",
    "s_exp_b": "Esta dirección ya no es válida. Si <b>ya has enviado</b> los fondos, no se pierden: el pago se procesará; contacta con la tienda si tienes dudas.",
    "s_exp_btn": "Crear una factura nueva",
    "s_nf_t": "Pago no encontrado",
    "s_nf_b": "El enlace está caducado o mal escrito. Revisa la dirección de tu email o vuelve a la tienda y empieza de nuevo.",
    "s_nf_btn": "Volver a la tienda",
    "r_amount": "Importe",
    "r_addr": "Dirección",
    "r_net": "Red",
    "step_exp": "El pago no ha llegado",
    "s_done_b0": "Pago recibido. Se ha notificado a {shop}.",
    "s_res_t": "Pago procesado",
    "s_under_t": "Pagado, pero no por completo",
    "s_under_b": "Solo llegaron <b>{received} de {amount} {coin}</b>: faltan <b>{diff} {coin}</b>. Se ha notificado a {shop}; para resolver la diferencia, contacta con la tienda.",
    "s_over_t": "Pagado con un importe de más",
    "s_over_b": "Se recibieron <b>{received} {coin}</b>, es decir, <b>{diff} {coin}</b> más que el importe de la factura ({amount} {coin}). Se ha notificado a {shop}; para aclarar la diferencia, contacta con la tienda.",
    "s_multi_t": "Pagado en varias transferencias",
    "s_multi_b": "En total se recibieron <b>{received} {coin}</b> (importe de la factura: {amount} {coin}). Se ha notificado a {shop}.",
    "s_late_t": "El pago llegó con retraso",
    "s_late_b": "<b>{received} {coin}</b> llegaron después de que venciera la factura (importe de la factura: {amount} {coin}). Se ha notificado a {shop}; si tu pedido no se confirma, contacta con la tienda.",
    "fin_q": "Resumen del pago",
    "fin_invoice": "Importe de la factura",
    "fin_paid": "Pagado",
    "fin_under": "Importe pendiente",
    "fin_over": "Excedente",
    "fin_fee": "Comisión de red",
    "fin_comm": "Comisión de ArzSepaar",
    "fin_fees": "Comisiones de red y de ArzSepaar",
    "fin_credited": "Abonado a la tienda",
    "fin_by_payer": "incluida en la factura",
    "fin_by_shop": "a cargo de la tienda",
    "step_under": "Se recibió menos que el importe de la factura",
    "step_over": "Se recibió más que el importe de la factura",
    "step_late": "Llegó después de que venciera la factura",
    "step_multi": "Recibido en varias transferencias",
    "sup_btn": "Contactar con soporte",
    "sup_short": "Soporte",
    "sup_title": "Soporte de ArzSepaar",
    "sup_sub": "Los datos de tu pago se adjuntan automáticamente: no tienes que buscar nada.",
    "sup_or": "o escríbenos aquí",
    "sup_email_l": "Email para la respuesta",
    "sup_email_ph": "you@example.com",
    "sup_msg_l": "Describe el problema",
    "sup_msg_ph": "Ej.: Envié la transferencia hace 20 minutos y el estado no ha cambiado…",
    "sup_send": "Enviar solicitud",
    "sup_sent_t": "Solicitud enviada",
    "sup_sent_b": "Te responderemos a tu email. En Telegram la conversación continúa con el mismo número de solicitud.",
    "sup_ref": "Solicitud n.º",
    "sup_sent_tg": "Continuar en Telegram",
    "sup_close": "Cerrar",
    "warn": [
      "Envía exactamente <b>{amount} {coin}</b> en una sola transferencia; de lo contrario, el pago llegará incompleto.",
      "Solo <b>{netfull}</b>. Los fondos enviados por otra red se perderán.",
      "Esta dirección solo acepta <b>{coin}</b>: cualquier otra moneda, incluida la moneda nativa de la red, no se puede recuperar.",
      "Esta dirección es de un solo uso: no vuelvas a enviar aquí después de pagar."
    ],
    "steps": [
      [
        "Esperando el pago",
        "Envía la transferencia desde tu wallet"
      ],
      [
        "Pago detectado",
        "Transacción encontrada en la cadena"
      ],
      [
        "Confirmación de red",
        "{std} — normalmente 1–3 minutos"
      ],
      [
        "Liquidado",
        "La tienda ha recibido tu pago"
      ]
    ],
    "nav": [
      "Privacidad",
      "Términos",
      "Ayuda"
    ]
  },
  "fr": {
    "to_pay": "Montant à payer",
    "usd": "≈ $",
    "addr_label": "Adresse du portefeuille · réseau {std} uniquement",
    "copy_addr": "Copier l'adresse",
    "copy_amt": "Copier le montant",
    "copied": "Copié",
    "timer_label": "L'adresse est valable pendant",
    "live": "Le statut se met à jour automatiquement",
    "ord_shop": "Boutique",
    "ord_num": "Commande",
    "ord_desc": "Description",
    "ord_id": "ID du paiement",
    "faq1_q": "Comment payer depuis un portefeuille ?",
    "faq1_a": "Ouvrez votre portefeuille → « Envoyer » → collez l'adresse (ou scannez le QR code) → saisissez le montant exact → choisissez le réseau {std} → confirmez.",
    "faq2_q": "Au bout de combien de temps le paiement est-il réglé ?",
    "faq2_a": "Sur {std}, généralement 1 à 3 minutes après l'envoi. Cette page se met à jour toute seule, vous pouvez la laisser ouverte. Dans certains cas, le crédit peut prendre jusqu'à 2 heures.",
    "bd_q": "Que comprend ce montant ?",
    "bd_base": "Sous-total",
    "bd_extra": "Frais de service",
    "bd_total": "Total",
    "bd_covered": "Tous les frais, de réseau et de service, sont pris en charge par la boutique. Aucun frais supplémentaire.",
    "s_confirm_t": "Paiement détecté",
    "s_confirm_b": "Votre transaction a été trouvée sur la blockchain. En attente de confirmations : sur <b>{std}</b>, cela prend généralement 1 à 3 minutes. La page se met à jour automatiquement.",
    "s_done_t": "Payé !",
    "s_done_b": "<b>{received} {coin}</b> reçus. Nous avons informé {shop}.",
    "s_done_btn": "Retour à la boutique",
    "s_done_auto": "Retour automatique dans 5 secondes",
    "s_exp_t": "Délai expiré",
    "s_exp_b": "Cette adresse n'est plus valide. Si vous avez <b>déjà envoyé</b> les fonds, ils ne sont pas perdus : le paiement sera traité ; en cas de question, contactez la boutique.",
    "s_exp_btn": "Créer une nouvelle facture",
    "s_nf_t": "Paiement introuvable",
    "s_nf_b": "Le lien est périmé ou comporte une erreur. Vérifiez l'adresse indiquée dans votre e-mail, ou retournez à la boutique et recommencez.",
    "s_nf_btn": "Retour à la boutique",
    "r_amount": "Montant",
    "r_addr": "Adresse",
    "r_net": "Réseau",
    "step_exp": "Le paiement n'est pas arrivé",
    "s_done_b0": "Paiement reçu. Nous avons informé {shop}.",
    "s_res_t": "Paiement traité",
    "s_under_t": "Payé, mais pas en totalité",
    "s_under_b": "Seuls <b>{received} sur {amount} {coin}</b> sont arrivés : il manque <b>{diff} {coin}</b>. Nous avons informé {shop} ; pour régler la différence, contactez la boutique.",
    "s_over_t": "Payé avec un excédent",
    "s_over_b": "<b>{received} {coin}</b> reçus, soit <b>{diff} {coin}</b> de plus que le montant de la facture ({amount} {coin}). Nous avons informé {shop} ; pour toute question sur la différence, contactez la boutique.",
    "s_multi_t": "Payé en plusieurs virements",
    "s_multi_b": "<b>{received} {coin}</b> reçus au total (montant de la facture : {amount} {coin}). Nous avons informé {shop}.",
    "s_late_t": "Paiement arrivé en retard",
    "s_late_b": "<b>{received} {coin}</b> sont arrivés après l'expiration de la facture (montant de la facture : {amount} {coin}). Nous avons informé {shop} ; si votre commande n'est pas confirmée, contactez la boutique.",
    "fin_q": "Récapitulatif du paiement",
    "fin_invoice": "Montant de la facture",
    "fin_paid": "Payé",
    "fin_under": "Manque",
    "fin_over": "Excédent",
    "fin_fee": "Frais de réseau",
    "fin_comm": "Commission ArzSepaar",
    "fin_fees": "Frais de réseau et commission ArzSepaar",
    "fin_credited": "Crédité à la boutique",
    "fin_by_payer": "inclus dans la facture",
    "fin_by_shop": "à la charge de la boutique",
    "step_under": "Montant reçu inférieur à celui de la facture",
    "step_over": "Montant reçu supérieur à celui de la facture",
    "step_late": "Arrivé après l'expiration de la facture",
    "step_multi": "Reçu en plusieurs virements",
    "sup_btn": "Contacter le support",
    "sup_short": "Support",
    "sup_title": "Support ArzSepaar",
    "sup_sub": "Les détails de votre paiement sont joints automatiquement, vous n'avez rien à chercher.",
    "sup_or": "ou écrivez-nous ici",
    "sup_email_l": "E-mail pour la réponse",
    "sup_email_ph": "you@example.com",
    "sup_msg_l": "Décrivez le problème",
    "sup_msg_ph": "Ex. : j'ai envoyé le virement il y a 20 minutes et le statut n'a pas changé…",
    "sup_send": "Envoyer la demande",
    "sup_sent_t": "Demande envoyée",
    "sup_sent_b": "Nous vous répondrons par e-mail. Dans Telegram, la conversation se poursuit sous le même numéro de demande.",
    "sup_ref": "Demande n°",
    "sup_sent_tg": "Continuer dans Telegram",
    "sup_close": "Fermer",
    "warn": [
      "Envoyez exactement <b>{amount} {coin}</b> en un seul virement ; sinon, le paiement arrivera incomplet.",
      "Uniquement <b>{netfull}</b>. Les fonds envoyés via un autre réseau seront perdus.",
      "Cette adresse accepte uniquement <b>{coin}</b> : toute autre cryptomonnaie, y compris celle du réseau lui-même, est irrécupérable.",
      "Cette adresse est à usage unique : n'y envoyez plus de fonds après avoir payé."
    ],
    "steps": [
      [
        "En attente du paiement",
        "Envoyez le virement depuis votre portefeuille"
      ],
      [
        "Paiement détecté",
        "Transaction trouvée sur la blockchain"
      ],
      [
        "Confirmation du réseau",
        "{std} — généralement 1 à 3 minutes"
      ],
      [
        "Réglé",
        "La boutique a reçu votre paiement"
      ]
    ],
    "nav": [
      "Confidentialité",
      "Conditions",
      "Aide"
    ]
  },
  "pt": {
    "to_pay": "Montante a pagar",
    "usd": "≈ $",
    "addr_label": "Endereço da carteira · apenas rede {std}",
    "copy_addr": "Copiar endereço",
    "copy_amt": "Copiar montante",
    "copied": "Copiado",
    "timer_label": "O endereço é válido durante",
    "live": "O estado é atualizado automaticamente",
    "ord_shop": "Loja",
    "ord_num": "Encomenda",
    "ord_desc": "Descrição",
    "ord_id": "ID do pagamento",
    "faq1_q": "Como pagar a partir de uma carteira?",
    "faq1_a": "Abra a sua carteira → «Enviar» → cole o endereço (ou leia o código QR) → introduza o montante exato → escolha a rede {std} → confirme.",
    "faq2_q": "Quanto tempo demora a confirmação do pagamento?",
    "faq2_a": "Na rede {std}, normalmente 1 a 3 minutos após o envio. Esta página atualiza-se sozinha, pode mantê-la aberta. Em alguns casos, o crédito pode demorar até 2 horas.",
    "bd_q": "O que inclui este montante?",
    "bd_base": "Subtotal",
    "bd_extra": "Taxa de serviço",
    "bd_total": "Total",
    "bd_covered": "Todas as taxas, de rede e de serviço, são suportadas pela loja. Sem custos adicionais.",
    "s_confirm_t": "Pagamento detetado",
    "s_confirm_b": "A sua transação foi encontrada na blockchain. A aguardar confirmações: na rede <b>{std}</b>, isto demora normalmente 1 a 3 minutos. A página é atualizada automaticamente.",
    "s_done_t": "Pago!",
    "s_done_b": "Recebemos <b>{received} {coin}</b>. Informámos {shop}.",
    "s_done_btn": "Voltar à loja",
    "s_done_auto": "Regresso automático dentro de 5 segundos",
    "s_exp_t": "Prazo expirado",
    "s_exp_b": "Este endereço já não é válido. Se <b>já enviou</b> os fundos, não se perderam: o pagamento será processado; em caso de dúvidas, contacte a loja.",
    "s_exp_btn": "Criar uma nova fatura",
    "s_nf_t": "Pagamento não encontrado",
    "s_nf_b": "A ligação está desatualizada ou contém um erro. Verifique o endereço indicado no seu e-mail ou volte à loja e comece de novo.",
    "s_nf_btn": "Voltar à loja",
    "r_amount": "Montante",
    "r_addr": "Endereço",
    "r_net": "Rede",
    "step_exp": "O pagamento não chegou",
    "s_done_b0": "Pagamento recebido. Informámos {shop}.",
    "s_res_t": "Pagamento processado",
    "s_under_t": "Pago, mas não na totalidade",
    "s_under_b": "Chegaram apenas <b>{received} de {amount} {coin}</b>: faltam <b>{diff} {coin}</b>. Informámos {shop}; para regularizar a diferença, contacte a loja.",
    "s_over_t": "Pago com excesso",
    "s_over_b": "Recebemos <b>{received} {coin}</b>, ou seja, mais <b>{diff} {coin}</b> do que o montante da fatura ({amount} {coin}). Informámos {shop}; para questões sobre a diferença, contacte a loja.",
    "s_multi_t": "Pago em várias transferências",
    "s_multi_b": "Recebemos <b>{received} {coin}</b> no total (montante da fatura: {amount} {coin}). Informámos {shop}.",
    "s_late_t": "Pagamento recebido com atraso",
    "s_late_b": "Recebemos <b>{received} {coin}</b> depois de a fatura ter expirado (montante da fatura: {amount} {coin}). Informámos {shop}; se a sua encomenda não for confirmada, contacte a loja.",
    "fin_q": "Resumo do pagamento",
    "fin_invoice": "Montante da fatura",
    "fin_paid": "Pago",
    "fin_under": "Em falta",
    "fin_over": "Em excesso",
    "fin_fee": "Taxa de rede",
    "fin_comm": "Comissão ArzSepaar",
    "fin_fees": "Taxa de rede e comissão ArzSepaar",
    "fin_credited": "Creditado à loja",
    "fin_by_payer": "incluída na fatura",
    "fin_by_shop": "a cargo da loja",
    "step_under": "Recebido montante inferior ao da fatura",
    "step_over": "Recebido montante superior ao da fatura",
    "step_late": "Recebido após o prazo da fatura",
    "step_multi": "Recebido em várias transferências",
    "sup_btn": "Contactar o suporte",
    "sup_short": "Suporte",
    "sup_title": "Suporte ArzSepaar",
    "sup_sub": "Os dados do seu pagamento são anexados automaticamente, não precisa de procurar nada.",
    "sup_or": "ou escreva-nos aqui",
    "sup_email_l": "E-mail para resposta",
    "sup_email_ph": "you@example.com",
    "sup_msg_l": "Descreva o problema",
    "sup_msg_ph": "Ex.: enviei a transferência há 20 minutos e o estado não mudou…",
    "sup_send": "Enviar pedido",
    "sup_sent_t": "Pedido enviado",
    "sup_sent_b": "Responderemos para o seu e-mail. No Telegram, a conversa continua com o mesmo número de pedido.",
    "sup_ref": "Pedido n.º",
    "sup_sent_tg": "Continuar no Telegram",
    "sup_close": "Fechar",
    "warn": [
      "Envie exatamente <b>{amount} {coin}</b> numa única transferência; caso contrário, o pagamento chegará incompleto.",
      "Apenas <b>{netfull}</b>. Os fundos enviados por outra rede serão perdidos.",
      "Este endereço aceita apenas <b>{coin}</b>: qualquer outra criptomoeda, incluindo a da própria rede, não pode ser recuperada.",
      "Este endereço é de utilização única: não envie mais fundos para ele depois de pagar."
    ],
    "steps": [
      [
        "A aguardar pagamento",
        "Envie a transferência a partir da sua carteira"
      ],
      [
        "Pagamento detetado",
        "Transação encontrada na blockchain"
      ],
      [
        "Confirmação da rede",
        "{std} — normalmente 1 a 3 minutos"
      ],
      [
        "Concluído",
        "A loja recebeu o seu pagamento"
      ]
    ],
    "nav": [
      "Privacidade",
      "Termos",
      "Ajuda"
    ]
  },
  "pl": {
    "to_pay": "Kwota do zapłaty",
    "usd": "≈ $",
    "addr_label": "Adres portfela · tylko sieć {std}",
    "copy_addr": "Kopiuj adres",
    "copy_amt": "Kopiuj kwotę",
    "copied": "Skopiowano",
    "timer_label": "Adres jest ważny przez",
    "live": "Status aktualizuje się automatycznie",
    "ord_shop": "Sklep",
    "ord_num": "Zamówienie",
    "ord_desc": "Opis",
    "ord_id": "ID płatności",
    "faq1_q": "Jak zapłacić z portfela?",
    "faq1_a": "Otwórz portfel → „Wyślij” → wklej adres (lub zeskanuj kod QR) → wpisz dokładną kwotę → wybierz sieć {std} → potwierdź.",
    "faq2_q": "Jak długo trwa rozliczenie?",
    "faq2_a": "W sieci {std} — zwykle 1–3 minuty po wysłaniu. Ta strona odświeża się sama, możesz ją spokojnie zostawić otwartą. W niektórych przypadkach zaksięgowanie środków może potrwać do 2 godzin.",
    "bd_q": "Co obejmuje ta kwota?",
    "bd_base": "Kwota zamówienia",
    "bd_extra": "Opłata serwisowa",
    "bd_total": "Razem",
    "bd_covered": "Wszystkie opłaty — sieciowe i serwisowe — pokrywa sklep. Nie musisz nic dopłacać.",
    "s_confirm_t": "Wykryto płatność",
    "s_confirm_b": "Twoja transakcja została znaleziona w sieci blockchain. Oczekiwanie na potwierdzenia — w sieci <b>{std}</b> zwykle trwa to 1–3 minuty. Strona aktualizuje się automatycznie.",
    "s_done_t": "Opłacono!",
    "s_done_b": "Otrzymano <b>{received} {coin}</b>. {shop} został powiadomiony.",
    "s_done_btn": "Powrót do sklepu",
    "s_done_auto": "Automatyczny powrót za 5 sekund",
    "s_exp_t": "Czas upłynął",
    "s_exp_b": "Ten adres nie jest już ważny. Jeśli <b>już wysłano</b> środki — nie przepadły: płatność zostanie przetworzona; w razie pytań skontaktuj się ze sklepem.",
    "s_exp_btn": "Utwórz nową płatność",
    "s_nf_t": "Nie znaleziono płatności",
    "s_nf_b": "Link jest nieaktualny lub błędnie wpisany. Sprawdź adres w wiadomości e-mail lub wróć do sklepu i zacznij od nowa.",
    "s_nf_btn": "Powrót do sklepu",
    "r_amount": "Kwota",
    "r_addr": "Adres",
    "r_net": "Sieć",
    "step_exp": "Płatność nie dotarła",
    "s_done_b0": "Płatność otrzymana. {shop} został powiadomiony.",
    "s_res_t": "Płatność przetworzona",
    "s_under_t": "Opłacono, ale nie w całości",
    "s_under_b": "Dotarło tylko <b>{received} z {amount} {coin}</b> — brakuje <b>{diff} {coin}</b>. {shop} został powiadomiony; w sprawie różnicy skontaktuj się ze sklepem.",
    "s_over_t": "Opłacono z nadpłatą",
    "s_over_b": "Otrzymano <b>{received} {coin}</b> — o <b>{diff} {coin}</b> więcej niż kwota faktury ({amount} {coin}). {shop} został powiadomiony; w sprawie różnicy skontaktuj się ze sklepem.",
    "s_multi_t": "Opłacono kilkoma przelewami",
    "s_multi_b": "Łącznie otrzymano <b>{received} {coin}</b> (kwota faktury: {amount} {coin}). {shop} został powiadomiony.",
    "s_late_t": "Płatność dotarła z opóźnieniem",
    "s_late_b": "<b>{received} {coin}</b> dotarło po upływie terminu faktury (kwota faktury: {amount} {coin}). {shop} został powiadomiony — jeśli zamówienie nie zostanie potwierdzone, skontaktuj się ze sklepem.",
    "fin_q": "Podsumowanie płatności",
    "fin_invoice": "Kwota faktury",
    "fin_paid": "Zapłacono",
    "fin_under": "Niedopłata",
    "fin_over": "Nadpłata",
    "fin_fee": "Opłata sieciowa",
    "fin_comm": "Prowizja ArzSepaar",
    "fin_fees": "Opłaty sieciowe i prowizja ArzSepaar",
    "fin_credited": "Zaksięgowano dla sklepu",
    "fin_by_payer": "wliczona w fakturę",
    "fin_by_shop": "pokrywa sklep",
    "step_under": "Otrzymano mniej niż kwota faktury",
    "step_over": "Otrzymano więcej niż kwota faktury",
    "step_late": "Dotarło po upływie terminu faktury",
    "step_multi": "Otrzymano kilkoma przelewami",
    "sup_btn": "Kontakt ze wsparciem",
    "sup_short": "Wsparcie",
    "sup_title": "Wsparcie ArzSepaar",
    "sup_sub": "Dane Twojej płatności zostaną dołączone automatycznie — nie musisz niczego wyszukiwać.",
    "sup_or": "lub napisz do nas tutaj",
    "sup_email_l": "E-mail do odpowiedzi",
    "sup_email_ph": "you@example.com",
    "sup_msg_l": "Opisz problem",
    "sup_msg_ph": "Np.: Przelew wysłany 20 minut temu, a status się nie zmienił…",
    "sup_send": "Wyślij zgłoszenie",
    "sup_sent_t": "Zgłoszenie wysłane",
    "sup_sent_b": "Odpowiemy na Twój e-mail. W Telegramie rozmowa jest kontynuowana pod tym samym numerem zgłoszenia.",
    "sup_ref": "Zgłoszenie nr",
    "sup_sent_tg": "Kontynuuj w Telegramie",
    "sup_close": "Zamknij",
    "warn": [
      "Wyślij dokładnie <b>{amount} {coin}</b> w jednym przelewie — w przeciwnym razie płatność dotrze niekompletna.",
      "Wyłącznie <b>{netfull}</b>. Środki wysłane w innej sieci przepadną.",
      "Ten adres akceptuje wyłącznie <b>{coin}</b> — każda inna waluta, także natywna waluta sieci, nie zostanie odzyskana.",
      "Ten adres jest jednorazowy — nie wysyłaj na niego ponownie po opłaceniu."
    ],
    "steps": [
      [
        "Oczekiwanie na płatność",
        "Wyślij przelew ze swojego portfela"
      ],
      [
        "Wykryto płatność",
        "Transakcja znaleziona w sieci blockchain"
      ],
      [
        "Potwierdzenie sieci",
        "{std} — zwykle 1–3 minuty"
      ],
      [
        "Rozliczono",
        "Sklep otrzymał Twoją płatność"
      ]
    ],
    "nav": [
      "Prywatność",
      "Regulamin",
      "Pomoc"
    ]
  },
  "hi": {
    "to_pay": "देय राशि",
    "usd": "≈ $",
    "addr_label": "वॉलेट पता · केवल {std} नेटवर्क",
    "copy_addr": "पता कॉपी करें",
    "copy_amt": "राशि कॉपी करें",
    "copied": "कॉपी हो गया",
    "timer_label": "पता इतने समय तक मान्य है",
    "live": "स्थिति अपने आप अपडेट होती है",
    "ord_shop": "दुकान",
    "ord_num": "ऑर्डर",
    "ord_desc": "विवरण",
    "ord_id": "भुगतान ID",
    "faq1_q": "वॉलेट से भुगतान कैसे करें?",
    "faq1_a": "अपना वॉलेट खोलें → “भेजें” → पता पेस्ट करें (या QR स्कैन करें) → सटीक राशि दर्ज करें → {std} नेटवर्क चुनें → पुष्टि करें।",
    "faq2_q": "पूरा होने में कितना समय लगता है?",
    "faq2_a": "{std} पर — भेजने के बाद आमतौर पर 1–3 मिनट। यह पेज खुद रिफ्रेश होता है, इसे खुला रख सकते हैं। कुछ मामलों में राशि जमा होने में 2 घंटे तक का समय लग सकता है।",
    "bd_q": "इस राशि में क्या शामिल है?",
    "bd_base": "मूल राशि",
    "bd_extra": "सेवा शुल्क",
    "bd_total": "कुल",
    "bd_covered": "सभी शुल्क — नेटवर्क और सेवा — दुकान वहन करती है। कोई अतिरिक्त शुल्क नहीं है।",
    "s_confirm_t": "भुगतान का पता चला",
    "s_confirm_b": "आपका ट्रांज़ैक्शन ऑन-चेन मिल गया। पुष्टियों की प्रतीक्षा — <b>{std}</b> पर इसमें आमतौर पर 1–3 मिनट लगते हैं। पेज अपने आप अपडेट होता है।",
    "s_done_t": "भुगतान हो गया!",
    "s_done_b": "<b>{received} {coin}</b> प्राप्त हुए। {shop} को सूचित कर दिया गया है।",
    "s_done_btn": "दुकान पर वापस जाएँ",
    "s_done_auto": "5 सेकंड में अपने आप वापस जा रहे हैं",
    "s_exp_t": "समय समाप्त",
    "s_exp_b": "यह पता अब मान्य नहीं है। यदि आपने राशि <b>already sent</b> कर दी है — तो वह खोई नहीं है: भुगतान संसाधित हो जाएगा; किसी भी प्रश्न के लिए दुकान से संपर्क करें।",
    "s_exp_btn": "नया इनवॉइस बनाएँ",
    "s_nf_t": "भुगतान नहीं मिला",
    "s_nf_b": "लिंक पुराना है या गलत टाइप किया गया है। अपने ईमेल से पता जाँचें या दुकान पर वापस जाकर फिर से शुरू करें।",
    "s_nf_btn": "दुकान पर वापस जाएँ",
    "r_amount": "राशि",
    "r_addr": "पता",
    "r_net": "नेटवर्क",
    "step_exp": "भुगतान नहीं पहुँचा",
    "s_done_b0": "भुगतान प्राप्त हो गया। {shop} को सूचित कर दिया गया है।",
    "s_res_t": "भुगतान संसाधित हो गया",
    "s_under_t": "भुगतान हुआ, लेकिन पूरा नहीं",
    "s_under_b": "{amount} {coin} में से केवल <b>{received} {coin}</b> पहुँचे — <b>{diff} {coin}</b> कम हैं। {shop} को सूचित कर दिया गया है; अंतर के लिए दुकान से संपर्क करें।",
    "s_over_t": "अधिक राशि के साथ भुगतान हुआ",
    "s_over_b": "<b>{received} {coin}</b> प्राप्त हुए — यह इनवॉइस राशि ({amount} {coin}) से <b>{diff} {coin}</b> अधिक है। {shop} को सूचित कर दिया गया है; अंतर के बारे में दुकान से संपर्क करें।",
    "s_multi_t": "भुगतान कई ट्रांसफ़र में हुआ",
    "s_multi_b": "कुल <b>{received} {coin}</b> प्राप्त हुए (इनवॉइस राशि: {amount} {coin})। {shop} को सूचित कर दिया गया है।",
    "s_late_t": "भुगतान देर से पहुँचा",
    "s_late_b": "इनवॉइस की समय-सीमा समाप्त होने के बाद <b>{received} {coin}</b> पहुँचे (इनवॉइस राशि: {amount} {coin})। {shop} को सूचित कर दिया गया है — यदि आपका ऑर्डर पुष्ट नहीं होता, तो दुकान से संपर्क करें।",
    "fin_q": "भुगतान का सारांश",
    "fin_invoice": "इनवॉइस राशि",
    "fin_paid": "भुगतान किया गया",
    "fin_under": "कम भुगतान",
    "fin_over": "अधिक भुगतान",
    "fin_fee": "नेटवर्क शुल्क",
    "fin_comm": "ArzSepaar शुल्क",
    "fin_fees": "नेटवर्क और ArzSepaar शुल्क",
    "fin_credited": "दुकान के खाते में जमा",
    "fin_by_payer": "इनवॉइस में शामिल",
    "fin_by_shop": "दुकान द्वारा वहन",
    "step_under": "इनवॉइस राशि से कम प्राप्त हुआ",
    "step_over": "इनवॉइस राशि से अधिक प्राप्त हुआ",
    "step_late": "इनवॉइस की समय-सीमा के बाद पहुँचा",
    "step_multi": "कई ट्रांसफ़र में प्राप्त हुआ",
    "sup_btn": "सहायता से संपर्क करें",
    "sup_short": "सहायता",
    "sup_title": "ArzSepaar सहायता",
    "sup_sub": "आपके भुगतान का विवरण अपने आप संलग्न हो जाता है — कुछ ढूँढने की ज़रूरत नहीं।",
    "sup_or": "या यहाँ हमें लिखें",
    "sup_email_l": "जवाब के लिए Email",
    "sup_email_ph": "you@example.com",
    "sup_msg_l": "समस्या बताएँ",
    "sup_msg_ph": "उदा.: मैंने 20 मिनट पहले ट्रांसफर भेजा और स्थिति नहीं बदली…",
    "sup_send": "अनुरोध भेजें",
    "sup_sent_t": "अनुरोध भेज दिया गया",
    "sup_sent_b": "हम आपके ईमेल पर जवाब देंगे। Telegram में बातचीत उसी अनुरोध संख्या के तहत जारी रहती है।",
    "sup_ref": "अनुरोध सं.",
    "sup_sent_tg": "Telegram में जारी रखें",
    "sup_close": "बंद करें",
    "warn": [
      "एक ही ट्रांसफर में ठीक <b>{amount} {coin}</b> भेजें — वरना भुगतान अधूरा पहुँचेगा।",
      "केवल <b>{netfull}</b>। किसी अन्य नेटवर्क पर भेजी गई राशि खो जाएगी।",
      "यह पता केवल <b>{coin}</b> स्वीकार करता है — नेटवर्क की मूल मुद्रा सहित कोई भी अन्य मुद्रा वापस नहीं मिल सकती।",
      "यह पता एक बार के उपयोग के लिए है — भुगतान के बाद इस पर दोबारा न भेजें।"
    ],
    "steps": [
      [
        "भुगतान की प्रतीक्षा",
        "अपने वॉलेट से ट्रांसफर भेजें"
      ],
      [
        "भुगतान का पता चला",
        "ट्रांज़ैक्शन ऑन-चेन मिल गया"
      ],
      [
        "नेटवर्क पुष्टि",
        "{std} — आमतौर पर 1–3 मिनट"
      ],
      [
        "पूरा हुआ",
        "दुकान को आपका भुगतान मिल गया है"
      ]
    ],
    "nav": [
      "गोपनीयता",
      "शर्तें",
      "मदद"
    ]
  },
  "vi": {
    "to_pay": "Số tiền cần thanh toán",
    "usd": "≈ $",
    "addr_label": "Địa chỉ ví · chỉ dùng mạng {std}",
    "copy_addr": "Sao chép địa chỉ",
    "copy_amt": "Sao chép số tiền",
    "copied": "Đã sao chép",
    "timer_label": "Địa chỉ còn hiệu lực trong",
    "live": "Trạng thái tự động cập nhật",
    "ord_shop": "Cửa hàng",
    "ord_num": "Đơn hàng",
    "ord_desc": "Mô tả",
    "ord_id": "Mã thanh toán",
    "faq1_q": "Thanh toán từ ví như thế nào?",
    "faq1_a": "Mở ví của bạn → “Gửi” → dán địa chỉ (hoặc quét mã QR) → nhập đúng số tiền → chọn mạng {std} → xác nhận.",
    "faq2_q": "Bao lâu thì hoàn tất?",
    "faq2_a": "Với {std} — thường 1–3 phút sau khi gửi. Trang này tự làm mới, bạn cứ để mở nhé. Trong một số trường hợp, việc cộng tiền có thể mất đến 2 giờ.",
    "bd_q": "Số tiền này bao gồm những gì?",
    "bd_base": "Tạm tính",
    "bd_extra": "Phí dịch vụ",
    "bd_total": "Tổng cộng",
    "bd_covered": "Cửa hàng chi trả mọi khoản phí — cả phí mạng và phí dịch vụ. Bạn không cần trả thêm gì cả.",
    "s_confirm_t": "Đã phát hiện thanh toán",
    "s_confirm_b": "Đã tìm thấy giao dịch của bạn trên blockchain. Đang chờ xác nhận — với <b>{std}</b> thường mất 1–3 phút. Trang tự động cập nhật.",
    "s_done_t": "Đã thanh toán!",
    "s_done_b": "Đã nhận <b>{received} {coin}</b>. {shop} đã được thông báo.",
    "s_done_btn": "Quay lại cửa hàng",
    "s_done_auto": "Tự động quay lại sau 5 giây",
    "s_exp_t": "Đã hết thời gian",
    "s_exp_b": "Địa chỉ này không còn hiệu lực. Nếu bạn <b>đã gửi</b> tiền — đừng lo, tiền không bị mất: khoản thanh toán vẫn được xử lý; hãy liên hệ cửa hàng nếu có thắc mắc.",
    "s_exp_btn": "Tạo hóa đơn mới",
    "s_nf_t": "Không tìm thấy thanh toán",
    "s_nf_b": "Liên kết đã cũ hoặc nhập sai. Hãy kiểm tra lại địa chỉ trong email hoặc quay lại cửa hàng và bắt đầu lại.",
    "s_nf_btn": "Quay lại cửa hàng",
    "r_amount": "Số tiền",
    "r_addr": "Địa chỉ",
    "r_net": "Mạng",
    "step_exp": "Thanh toán chưa đến",
    "s_done_b0": "Đã nhận được thanh toán. {shop} đã được thông báo.",
    "s_res_t": "Thanh toán đã được xử lý",
    "s_under_t": "Đã thanh toán, nhưng chưa đủ",
    "s_under_b": "Chỉ nhận được <b>{received} trên {amount} {coin}</b> — còn thiếu <b>{diff} {coin}</b>. {shop} đã được thông báo; hãy liên hệ cửa hàng để xử lý khoản chênh lệch.",
    "s_over_t": "Đã thanh toán dư",
    "s_over_b": "Đã nhận <b>{received} {coin}</b> — nhiều hơn số tiền hóa đơn ({amount} {coin}) là <b>{diff} {coin}</b>. {shop} đã được thông báo; hãy liên hệ cửa hàng về khoản chênh lệch.",
    "s_multi_t": "Đã thanh toán qua nhiều giao dịch",
    "s_multi_b": "Tổng cộng đã nhận <b>{received} {coin}</b> (số tiền hóa đơn: {amount} {coin}). {shop} đã được thông báo.",
    "s_late_t": "Thanh toán đến muộn",
    "s_late_b": "<b>{received} {coin}</b> đã đến sau khi hóa đơn hết hạn (số tiền hóa đơn: {amount} {coin}). {shop} đã được thông báo — nếu đơn hàng chưa được xác nhận, hãy liên hệ cửa hàng.",
    "fin_q": "Tóm tắt thanh toán",
    "fin_invoice": "Số tiền hóa đơn",
    "fin_paid": "Đã thanh toán",
    "fin_under": "Thanh toán thiếu",
    "fin_over": "Thanh toán dư",
    "fin_fee": "Phí mạng",
    "fin_comm": "Phí ArzSepaar",
    "fin_fees": "Phí mạng và phí ArzSepaar",
    "fin_credited": "Đã ghi có cho cửa hàng",
    "fin_by_payer": "đã tính trong hóa đơn",
    "fin_by_shop": "do cửa hàng chịu",
    "step_under": "Đã nhận ít hơn số tiền hóa đơn",
    "step_over": "Đã nhận nhiều hơn số tiền hóa đơn",
    "step_late": "Đến sau khi hóa đơn hết hạn",
    "step_multi": "Đã nhận qua nhiều giao dịch",
    "sup_btn": "Liên hệ hỗ trợ",
    "sup_short": "Hỗ trợ",
    "sup_title": "ArzSepaar Support",
    "sup_sub": "Thông tin thanh toán của bạn được đính kèm tự động — không cần tra cứu gì cả.",
    "sup_or": "hoặc nhắn cho chúng tôi tại đây",
    "sup_email_l": "Email để nhận phản hồi",
    "sup_email_ph": "you@example.com",
    "sup_msg_l": "Mô tả vấn đề",
    "sup_msg_ph": "Ví dụ: Tôi đã chuyển tiền 20 phút trước mà trạng thái vẫn chưa thay đổi…",
    "sup_send": "Gửi yêu cầu",
    "sup_sent_t": "Đã gửi yêu cầu",
    "sup_sent_b": "Chúng tôi sẽ phản hồi qua email của bạn. Trên Telegram, cuộc trò chuyện tiếp tục theo cùng số yêu cầu.",
    "sup_ref": "Yêu cầu số",
    "sup_sent_tg": "Tiếp tục trên Telegram",
    "sup_close": "Đóng",
    "warn": [
      "Hãy gửi đúng <b>{amount} {coin}</b> trong một lần chuyển duy nhất — nếu không, khoản thanh toán sẽ bị thiếu.",
      "Chỉ dùng <b>{netfull}</b>. Tiền gửi qua mạng khác sẽ bị mất.",
      "Địa chỉ này chỉ chấp nhận <b>{coin}</b> — bất kỳ đồng coin nào khác, kể cả đồng coin gốc của mạng, đều không thể khôi phục được.",
      "Địa chỉ này chỉ dùng một lần — đừng gửi lại sau khi đã thanh toán."
    ],
    "steps": [
      [
        "Đang chờ thanh toán",
        "Gửi khoản chuyển từ ví của bạn"
      ],
      [
        "Đã phát hiện thanh toán",
        "Đã tìm thấy giao dịch trên blockchain"
      ],
      [
        "Xác nhận trên mạng",
        "{std} — thường mất 1–3 phút"
      ],
      [
        "Hoàn tất",
        "Cửa hàng đã nhận được thanh toán của bạn"
      ]
    ],
    "nav": [
      "Quyền riêng tư",
      "Điều khoản",
      "Trợ giúp"
    ]
  },
  "id": {
    "to_pay": "Jumlah yang harus dibayar",
    "usd": "≈ $",
    "addr_label": "Alamat dompet · hanya jaringan {std}",
    "copy_addr": "Salin alamat",
    "copy_amt": "Salin jumlah",
    "copied": "Tersalin",
    "timer_label": "Alamat berlaku selama",
    "live": "Status diperbarui otomatis",
    "ord_shop": "Toko",
    "ord_num": "Pesanan",
    "ord_desc": "Deskripsi",
    "ord_id": "ID Pembayaran",
    "faq1_q": "Bagaimana cara membayar dari dompet?",
    "faq1_a": "Buka dompet Anda → “Kirim” → tempel alamat (atau pindai QR) → masukkan jumlah yang tepat → pilih jaringan {std} → konfirmasi.",
    "faq2_q": "Berapa lama sampai selesai?",
    "faq2_a": "Di {std} — biasanya 1–3 menit setelah pengiriman. Halaman ini menyegarkan sendiri, silakan biarkan tetap terbuka. Dalam beberapa kasus, proses pengkreditan bisa memakan waktu hingga 2 jam.",
    "bd_q": "Apa saja yang termasuk dalam jumlah ini?",
    "bd_base": "Subtotal",
    "bd_extra": "Biaya layanan",
    "bd_total": "Total",
    "bd_covered": "Semua biaya — jaringan dan layanan — ditanggung oleh toko. Tidak ada biaya tambahan.",
    "s_confirm_t": "Pembayaran terdeteksi",
    "s_confirm_b": "Transaksi Anda ditemukan on-chain. Menunggu konfirmasi — di <b>{std}</b> biasanya memakan waktu 1–3 menit. Halaman diperbarui otomatis.",
    "s_done_t": "Terbayar!",
    "s_done_b": "<b>{received} {coin}</b> telah diterima. {shop} telah diberi tahu.",
    "s_done_btn": "Kembali ke toko",
    "s_done_auto": "Kembali otomatis dalam 5 detik",
    "s_exp_t": "Waktu habis",
    "s_exp_b": "Alamat ini tidak lagi berlaku. Jika Anda <b>sudah mengirim</b> dana — dana tidak hilang: pembayaran akan tetap diproses; hubungi toko jika ada pertanyaan.",
    "s_exp_btn": "Buat faktur baru",
    "s_nf_t": "Pembayaran tidak ditemukan",
    "s_nf_b": "Tautan sudah kedaluwarsa atau salah ketik. Periksa alamat dari email Anda atau kembali ke toko dan mulai lagi.",
    "s_nf_btn": "Kembali ke toko",
    "r_amount": "Jumlah",
    "r_addr": "Alamat",
    "r_net": "Jaringan",
    "step_exp": "Pembayaran tidak diterima",
    "s_done_b0": "Pembayaran telah diterima. {shop} telah diberi tahu.",
    "s_res_t": "Pembayaran telah diproses",
    "s_under_t": "Terbayar, tetapi tidak penuh",
    "s_under_b": "Hanya <b>{received} dari {amount} {coin}</b> yang masuk — kurang <b>{diff} {coin}</b>. {shop} telah diberi tahu; hubungi toko untuk menyelesaikan selisihnya.",
    "s_over_t": "Terbayar dengan kelebihan",
    "s_over_b": "<b>{received} {coin}</b> telah diterima — <b>{diff} {coin}</b> lebih banyak dari jumlah tagihan ({amount} {coin}). {shop} telah diberi tahu; hubungi toko terkait selisihnya.",
    "s_multi_t": "Terbayar lewat beberapa transfer",
    "s_multi_b": "Total <b>{received} {coin}</b> telah diterima (jumlah tagihan: {amount} {coin}). {shop} telah diberi tahu.",
    "s_late_t": "Pembayaran masuk terlambat",
    "s_late_b": "<b>{received} {coin}</b> masuk setelah tagihan kedaluwarsa (jumlah tagihan: {amount} {coin}). {shop} telah diberi tahu — jika pesanan Anda tidak terkonfirmasi, hubungi toko.",
    "fin_q": "Ringkasan pembayaran",
    "fin_invoice": "Jumlah tagihan",
    "fin_paid": "Dibayar",
    "fin_under": "Kurang bayar",
    "fin_over": "Lebih bayar",
    "fin_fee": "Biaya jaringan",
    "fin_comm": "Biaya ArzSepaar",
    "fin_fees": "Biaya jaringan dan ArzSepaar",
    "fin_credited": "Dikreditkan ke toko",
    "fin_by_payer": "termasuk dalam tagihan",
    "fin_by_shop": "ditanggung toko",
    "step_under": "Diterima kurang dari jumlah tagihan",
    "step_over": "Diterima lebih dari jumlah tagihan",
    "step_late": "Masuk setelah tagihan kedaluwarsa",
    "step_multi": "Diterima lewat beberapa transfer",
    "sup_btn": "Hubungi dukungan",
    "sup_short": "Dukungan",
    "sup_title": "Dukungan ArzSepaar",
    "sup_sub": "Detail pembayaran Anda dilampirkan otomatis — tidak perlu mencari apa pun.",
    "sup_or": "atau tulis pesan kepada kami di sini",
    "sup_email_l": "Email untuk balasan",
    "sup_email_ph": "you@example.com",
    "sup_msg_l": "Jelaskan masalahnya",
    "sup_msg_ph": "Mis.: Saya mengirim transfer 20 menit lalu dan statusnya belum berubah…",
    "sup_send": "Kirim permintaan",
    "sup_sent_t": "Permintaan terkirim",
    "sup_sent_b": "Kami akan membalas ke email Anda. Di Telegram, percakapan berlanjut dengan nomor permintaan yang sama.",
    "sup_ref": "Permintaan No. ",
    "sup_sent_tg": "Lanjutkan di Telegram",
    "sup_close": "Tutup",
    "warn": [
      "Kirim tepat <b>{amount} {coin}</b> dalam satu kali transfer — jika tidak, pembayaran akan diterima tidak lengkap.",
      "Hanya <b>{netfull}</b>. Dana yang dikirim melalui jaringan lain akan hilang.",
      "Alamat ini hanya menerima <b>{coin}</b> — koin lain apa pun, termasuk koin native jaringan, tidak dapat dipulihkan.",
      "Alamat ini hanya untuk sekali pakai — jangan kirim lagi ke alamat ini setelah membayar."
    ],
    "steps": [
      [
        "Menunggu pembayaran",
        "Kirim transfer dari dompet Anda"
      ],
      [
        "Pembayaran terdeteksi",
        "Transaksi ditemukan on-chain"
      ],
      [
        "Konfirmasi jaringan",
        "{std} — biasanya 1–3 menit"
      ],
      [
        "Selesai",
        "Toko telah menerima pembayaran Anda"
      ]
    ],
    "nav": [
      "Privasi",
      "Ketentuan",
      "Bantuan"
    ]
  }
};

export function dictFor(lang: Lang): Dict {
  return DICTS[lang] || DICTS.en;
}
