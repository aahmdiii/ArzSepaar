import React from 'react';
import CurrencyFormatter from '../../../helpers/currency-formatter';
import ArrowRight from '../../../media/svg/arrow-right.svg';
import GearSVG from '../../../media/svg/gear.svg';
import styles from './PanelContentWidget.module.scss';

export default function PanelContentWidget({
  title, value, secValue, currencyLocale, actionURL, actionText, setWithdrawTab,
}) {
  value = CurrencyFormatter(value, currencyLocale);
  actionURL = '#';

  return (
    <div className={styles.container}>
      <div className={styles.header}>{title}</div>
      <div className={styles.contentWrapper}>
        <div className={styles.content}>
          <div className={styles.display}>
            <div className={styles.currency}>{value}</div>
            <p className={styles.symbol}>$</p>
          </div>
          {secValue !== -1 && (
            <div className={styles.display}>
              <div className={styles.altCurrency}>{secValue}</div>
              <p className={`${styles.symbol} ${styles.symbolSmall}`}>$</p>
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
              <GearSVG className={styles.svg} />
            ) : (
              <ArrowRight className={styles.svg} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
