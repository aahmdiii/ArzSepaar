import React, { FC, useEffect, useState } from 'react';
import { Dict } from '@checkout/app/modules/payment/core/i18n';
import { PageVM } from '@checkout/app/modules/payment/core/vm';
import {
  IconCheck,
  IconMail,
  IconTelegram,
} from '@checkout/app/modules/payment/core/icons';

interface Props {
  t: Dict;
  vm: PageVM | null;
  tgBotBase: string;
  onClose: () => void;
}

const SUPPORT_EMAIL = 'support@arzsepaar.com';

const SupportModal: FC<Props> = ({ t, vm, tgBotBase, onClose }) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [ref, setRef] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const tgPay = vm ? `${tgBotBase}?start=p_${vm.id}` : tgBotBase;
  const tgTicket = ref ? `${tgBotBase}?start=t_${ref}` : tgPay;

  const contextLines = vm
    ? [
        `Payment ID: ${vm.id}`,
        `Order: #${vm.order} · ${vm.shop}`,
        `Amount: ${vm.amount} ${vm.coin} · ${vm.std}`,
      ]
    : [];
  const subject = vm ? `ArzSepaar payment ${vm.idShort}` : 'ArzSepaar payment support';
  const mailBody = (extra: string) =>
    [...contextLines, '', extra].join('\n');
  const emailChannelHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(mailBody(''))}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    const endpoint = import.meta.env.VITE_SUPPORT_ENDPOINT as string | undefined;
    const payload = {
      email,
      message,
      payment_id: vm?.id ?? null,
      order_id: vm?.order ?? null,
      shop_name: vm?.shop ?? null,
      amount: vm?.amount ?? null,
      currency: vm?.coin ?? null,
      network: vm?.std ?? null,
    };
    try {
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ref?: string;
          reference?: string;
        };
        setRef(data.ref || data.reference || null);
      } else {
        // No backend configured yet → fall back to an email draft. Wiring the
        // helper-bot/Chatwoot endpoint later is just setting VITE_SUPPORT_ENDPOINT.
        const href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
          subject
        )}&body=${encodeURIComponent(mailBody(`${message}\n\nReply to: ${email}`))}`;
        window.location.href = href;
        setRef(null);
      }
      setSent(true);
    } catch {
      // Even if the POST fails, offer the email fallback so the user is not stuck.
      const href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(mailBody(`${message}\n\nReply to: ${email}`))}`;
      window.location.href = href;
      setRef(null);
      setSent(true);
    } finally {
      setSending(false);
    }
  };

  const onOverlay = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="zp-modal" role="dialog" aria-modal="true" aria-label={t.sup_title} onClick={onOverlay}>
      <div className="zp-dlg">
        {!sent ? (
          <>
            <div className="zp-dlg-head">
              <span className="zp-dlg-title">{t.sup_title}</span>
              <button type="button" className="zp-x" aria-label={t.sup_close} onClick={onClose}>
                ×
              </button>
            </div>
            <p className="zp-dlg-sub">{t.sup_sub}</p>

            {vm && (
              <div className="zp-ctx">
                <span>{vm.idShort}</span>
                <span>
                  #{vm.order} · {vm.shop}
                </span>
                <span>
                  {vm.amount} {vm.coin} · {vm.std}
                </span>
              </div>
            )}

            <div className="zp-chan">
              <a href={tgPay} target="_blank" rel="noopener noreferrer">
                <IconTelegram />
                <span>Telegram</span>
              </a>
              <a href={emailChannelHref}>
                <IconMail />
                <span>Email</span>
              </a>
            </div>

            <div className="zp-or">{t.sup_or}</div>

            <form onSubmit={submit}>
              <div className="zp-field">
                <label htmlFor="zp-f-email">{t.sup_email_l}</label>
                <input
                  className="zp-inp"
                  id="zp-f-email"
                  type="email"
                  required
                  placeholder={t.sup_email_ph}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="zp-field">
                <label htmlFor="zp-f-msg">{t.sup_msg_l}</label>
                <textarea
                  className="zp-inp"
                  id="zp-f-msg"
                  required
                  placeholder={t.sup_msg_ph}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <button type="submit" className="zp-btn pri zp-supbtn" disabled={sending}>
                <IconTelegram />
                <span>{t.sup_send}</span>
              </button>
            </form>
          </>
        ) : (
          <div className="zp-sent">
            <div className="zp-sicon ok">
              <IconCheck />
            </div>
            <div className="zp-stitle">{t.sup_sent_t}</div>
            {ref && (
              <div className="zp-ctx" style={{ justifyContent: 'center' }}>
                <span>
                  {t.sup_ref} {ref}
                </span>
              </div>
            )}
            <p className="zp-sbody">{t.sup_sent_b}</p>
            <div className="zp-btns" style={{ marginTop: 6, justifyContent: 'center' }}>
              <a className="zp-btn pri" href={tgTicket} target="_blank" rel="noopener noreferrer">
                <IconTelegram />
                <span>{t.sup_sent_tg}</span>
              </a>
              <button type="button" className="zp-btn gho" onClick={onClose}>
                {t.sup_close}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SupportModal;
