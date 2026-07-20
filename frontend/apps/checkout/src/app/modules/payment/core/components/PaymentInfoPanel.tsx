import React, { FC } from 'react';
import { Dict, Lang } from '@checkout/app/modules/payment/core/i18n';
import { PageVM } from '@checkout/app/modules/payment/core/vm';
import { Countdown } from '@checkout/app/modules/payment/core/useCountdown';
import StatusStepper, {
  StepGroup,
} from '@checkout/app/modules/payment/core/components/StatusStepper';
import Rich from '@checkout/app/modules/payment/core/components/Rich';
import { IconChat, IconTelegram } from '@checkout/app/modules/payment/core/icons';

type PanelGroup = StepGroup | 'notfound';

interface Props {
  t: Dict;
  vm: PageVM | null;
  group: PanelGroup;
  tr: (s: string) => string;
  trHtml: (s: string) => string;
  countdown: Countdown;
  langCode: Lang;
  tgPayLink: string;
  onSupport: () => void;
}

const SupportButtons: FC<Pick<Props, 't' | 'tgPayLink' | 'onSupport'>> = ({
  t,
  tgPayLink,
  onSupport,
}) => (
  <div className="zp-btns" style={{ marginTop: 16 }}>
    <button
      type="button"
      className="zp-btn gho"
      style={{ flex: 1, justifyContent: 'center', whiteSpace: 'nowrap' }}
      onClick={onSupport}
    >
      <IconChat />
      <span>{t.sup_short}</span>
    </button>
    <a
      className="zp-btn gho"
      style={{ flex: 1, justifyContent: 'center', whiteSpace: 'nowrap' }}
      href={tgPayLink}
      target="_blank"
      rel="noopener noreferrer"
    >
      <IconTelegram />
      <span>Telegram</span>
    </a>
  </div>
);

const PaymentInfoPanel: FC<Props> = ({
  t,
  vm,
  group,
  tr,
  trHtml,
  countdown,
  langCode,
  tgPayLink,
  onSupport,
}) => {
  if (group === 'notfound' || !vm) {
    return <SupportButtons t={t} tgPayLink={tgPayLink} onSupport={onSupport} />;
  }

  const timerCls = countdown.crit ? 'crit' : countdown.low ? 'low' : '';

  return (
    <>
      {group === 'pending' && (
        <div className="zp-timer">
          <p className="zp-lbl" style={{ margin: 0 }}>
            {t.timer_label}
          </p>
          <span className={`zp-timer-num ${timerCls}`}>{countdown.text}</span>
          <span className="zp-live">
            <i />
            {t.live}
          </span>
        </div>
      )}
      {group === 'confirming' && (
        <div className="zp-timer">
          <span className="zp-live">
            <i />
            {t.live}
          </span>
        </div>
      )}

      <StatusStepper t={t} group={group} tr={tr} />

      <dl className="zp-ordr">
        <div>
          <dt>{t.ord_shop}</dt>
          <dd>{vm.shop}</dd>
        </div>
        {vm.order && (
          <div>
            <dt>{t.ord_num}</dt>
            <dd>
              {langCode === 'ru' ? '№' : '#'}
              {vm.order}
            </dd>
          </div>
        )}
        {vm.desc && (
          <div>
            <dt>{t.ord_desc}</dt>
            <dd>{vm.desc}</dd>
          </div>
        )}
        <div>
          <dt>{t.ord_id}</dt>
          <dd className="mono">{vm.idShort}</dd>
        </div>
      </dl>

      <div className="zp-faq">
        {(group === 'pending' || group === 'confirming') && vm.breakdown && (
          <details open>
            <summary>{t.bd_q}</summary>
            {vm.breakdown.shopCovers ? (
              <p>{t.bd_covered}</p>
            ) : (
              <dl className="zp-ordr" style={{ marginTop: 8 }}>
                <div>
                  <dt>{t.bd_base}</dt>
                  <dd className="mono">
                    {vm.breakdown.base} {vm.coin}
                  </dd>
                </div>
                <div>
                  <dt>{t.bd_extra}</dt>
                  <dd className="mono">
                    {vm.breakdown.extra} {vm.coin}
                  </dd>
                </div>
                <div style={{ borderTop: '1px solid var(--line)', paddingTop: 7, marginTop: 2 }}>
                  <dt style={{ color: 'var(--ink)', fontWeight: 700 }}>{t.bd_total}</dt>
                  <dd className="mono" style={{ fontWeight: 700 }}>
                    {vm.amount} {vm.coin}
                  </dd>
                </div>
              </dl>
            )}
          </details>
        )}
        <details>
          <summary>{t.faq1_q}</summary>
          <Rich tag="p" html={trHtml(t.faq1_a)} />
        </details>
        <details>
          <summary>{t.faq2_q}</summary>
          <Rich tag="p" html={trHtml(t.faq2_a)} />
        </details>
      </div>

      <SupportButtons t={t} tgPayLink={tgPayLink} onSupport={onSupport} />
    </>
  );
};

export default PaymentInfoPanel;
