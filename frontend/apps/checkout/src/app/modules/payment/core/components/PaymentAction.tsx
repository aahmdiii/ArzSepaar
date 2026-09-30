import React, { FC } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import currencyInfo from '@checkout/core/constant/curency-info';
import { Dict } from '@checkout/app/modules/payment/core/i18n';
import { PageVM, SuccessKind } from '@checkout/app/modules/payment/core/vm';
import { StepGroup } from '@checkout/app/modules/payment/core/components/StatusStepper';
import CopyButton from '@checkout/app/modules/payment/core/components/CopyButton';
import Rich from '@checkout/app/modules/payment/core/components/Rich';
import {
  IconBack,
  IconChat,
  IconCheck,
  IconClock,
  IconPlus,
  IconRadar,
  IconSearch,
} from '@checkout/app/modules/payment/core/icons';

export type ActionGroup = StepGroup | 'notfound';

interface Props {
  t: Dict;
  vm: PageVM | null;
  group: ActionGroup;
  kind: SuccessKind;
  tr: (s: string) => string;
  trHtml: (s: string) => string;
  successHref: string | null;
  cancelHref: string | null;
  landing: string;
  autoReturn: boolean;
  onSupport: () => void;
}

const PaymentAction: FC<Props> = ({
  t,
  vm,
  group,
  kind,
  tr,
  trHtml,
  successHref,
  cancelHref,
  landing,
  autoReturn,
  onSupport,
}) => {
  if (group === 'notfound' || !vm) {
    return (
      <div className="zp-state">
        <div className="zp-sicon err">
          <IconSearch />
        </div>
        <div className="zp-stitle">{t.s_nf_t}</div>
        <p className="zp-sbody">{t.s_nf_b}</p>
        <div className="zp-btns" style={{ marginTop: 8 }}>
          <a className="zp-btn gho" href={landing} target="_blank" rel="noopener noreferrer">
            <IconBack />
            <span>{t.s_nf_btn}</span>
          </a>
          <button type="button" className="zp-btn gho" onClick={onSupport}>
            <IconChat />
            <span>{t.sup_short}</span>
          </button>
        </div>
      </div>
    );
  }

  if (group === 'pending') {
    // Prefer the real coin logo (matches the network+token variant, e.g. USDT
    // on BEP20 vs TRC20 look identical as text but are visually distinct
    // coins to the customer); fall back to an initials badge if we don't have
    // an icon for this currency.
    const icon = currencyInfo[vm.iconKey] || currencyInfo[vm.coin.toUpperCase()];
    return (
      <>
        <p className="zp-lbl">{t.to_pay}</p>
        <div className="zp-amt-row">
          {icon ? (
            <img className="zp-coinicon" src={icon.img} alt={vm.coin} aria-hidden="true" />
          ) : (
            <div className="zp-coinbadge" aria-hidden="true">
              {vm.coinInitials}
            </div>
          )}
          <div>
            <span className="zp-amt" translate="no">
              {vm.amount}
              <small>{vm.coin}</small>
            </span>
          </div>
          <span className="zp-usd" translate="no">
            {t.usd}
            {vm.usd}
          </span>
        </div>
        <span className="zp-net">{vm.netChip}</span>

        <div className="zp-payrow">
          <div className="zp-qr">
            <QRCodeSVG value={vm.qrValue} size={148} level="M" />
          </div>
          <div className="zp-addr-col">
            <p className="zp-lbl">{tr(t.addr_label)}</p>
            <div className="zp-addr" translate="no">
              {vm.address}
            </div>
            <div className="zp-btns">
              <CopyButton value={vm.address} label={t.copy_addr} copiedLabel={t.copied} variant="pri" />
              <CopyButton value={vm.amount} label={t.copy_amt} copiedLabel={t.copied} variant="gho" />
            </div>
          </div>
        </div>

        <div className="zp-warn">
          {t.warn.map((w, i) => (
            <Rich key={i} tag="div" html={`<span>${trHtml(w)}</span>`} />
          ))}
        </div>
      </>
    );
  }

  if (group === 'confirming') {
    return (
      <div className="zp-state">
        <div className="zp-sicon wait">
          <IconRadar />
        </div>
        <div className="zp-stitle">{t.s_confirm_t}</div>
        <Rich tag="p" className="zp-sbody" html={trHtml(t.s_confirm_b)} />
        <dl className="zp-receipt">
          <div>
            <dt>{t.r_amount}</dt>
            <dd>
              {vm.amount} {vm.coin}
            </dd>
          </div>
          <div>
            <dt>{t.r_net}</dt>
            <dd>{vm.std}</dd>
          </div>
          <div>
            <dt>{t.r_addr}</dt>
            <dd>{vm.addrShort}</dd>
          </div>
        </dl>
      </div>
    );
  }

  if (group === 'success') {
    // Never show the invoice amount as "received": without a reported received
    // amount (older gateway) the body carries no amounts at all.
    const hasFin = vm.fin !== null;
    const title =
      kind === 'resolved'
        ? t.s_res_t
        : kind === 'underpaid'
          ? t.s_under_t
          : kind === 'overpaid'
            ? t.s_over_t
            : kind === 'multiple'
              ? t.s_multi_t
              : kind === 'delayed'
                ? t.s_late_t
                : t.s_done_t;
    const body = !hasFin
      ? t.s_done_b0
      : kind === 'underpaid'
        ? t.s_under_b
        : kind === 'overpaid'
          ? t.s_over_b
          : kind === 'multiple'
            ? t.s_multi_b
            : kind === 'delayed'
              ? t.s_late_b
              : t.s_done_b;
    const warn = kind === 'underpaid' || kind === 'overpaid' || kind === 'delayed';
    return (
      <div className="zp-state">
        <div className={`zp-sicon ${warn ? 'warn' : 'ok'}`}>
          {warn ? <b style={{ fontSize: 26, lineHeight: 1 }}>!</b> : <IconCheck />}
        </div>
        <div className="zp-stitle">{title}</div>
        <Rich tag="p" className="zp-sbody" html={trHtml(body)} />
        <div className="zp-btns" style={{ marginTop: 8 }}>
          <a className="zp-btn pri" href={successHref || landing} target={successHref ? undefined : '_blank'} rel="noopener noreferrer">
            <IconBack />
            <span>{t.s_done_btn}</span>
          </a>
        </div>
        {autoReturn && (
          <span className="zp-live" style={{ marginTop: 4 }}>
            <i />
            {t.s_done_auto}
          </span>
        )}
      </div>
    );
  }

  // expired / canceled / rejected
  return (
    <div className="zp-state">
      <div className="zp-sicon err">
        <IconClock />
      </div>
      <div className="zp-stitle">{t.s_exp_t}</div>
      <Rich tag="p" className="zp-sbody" html={trHtml(t.s_exp_b)} />
      <div className="zp-btns" style={{ marginTop: 8 }}>
        <a className="zp-btn pri" href={cancelHref || landing} target={cancelHref ? undefined : '_blank'} rel="noopener noreferrer">
          <IconPlus />
          <span>{t.s_exp_btn}</span>
        </a>
        <button type="button" className="zp-btn gho" onClick={onSupport}>
          <IconChat />
          <span>{t.sup_short}</span>
        </button>
      </div>
    </div>
  );
};

export default PaymentAction;
