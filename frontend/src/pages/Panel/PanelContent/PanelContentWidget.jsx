import React from 'react';
import CurrencyFormatter from '../../../helpers/currency-formatter';
import { ReactComponent as ArrowRight } from '../../../media/svg/arrow-right.svg';
import { ReactComponent as GearSVG } from '../../../media/svg/gear.svg';
import styles from './PanelContentWidget.module.scss';

export default function PanelContentWidget({
  title, value, secValue, currencyLocale, actionText, children,
}) {
  const formattedValue = CurrencyFormatter(value, currencyLocale);

  return (
    <div className={styles.container}>
      <div className={styles.header}>{title}</div>
      <div className={styles.contentWrapper}>
        <div className={styles.content}>
          <div className={styles.display}>
            <div className={styles.currency}>{formattedValue}</div>
            <p className={styles.symbol}>$</p>
          </div>
          {secValue !== -1 && (
            <div className={styles.display}>
              <div className={styles.altCurrency}>{secValue}</div>
              {/* <p className={`${styles.symbol} ${styles.symbolSmall}`}>$</p> */}
            </div>
          )}
        </div>
        {actionText && (
          <div
            className={styles.link}
            // onClick={() => setWithdrawTab((old) => !old)}
          >
            {actionText}
            {actionText === 'Hedge fund settings' ? (
              <GearSVG />
            ) : (
              <ArrowRight />
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
