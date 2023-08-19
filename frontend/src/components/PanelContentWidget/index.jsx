import React from 'react';
import { Skeleton } from '@mui/material';
import CurrencyFormatter from '../../helpers/currency-formatter';
import { ReactComponent as ArrowRight } from '../../media/svg/arrow-right.svg';
import { ReactComponent as GearSVG } from '../../media/svg/gear.svg';
import styles from './index.module.scss';

export default function PanelContentWidget({
  title,
  value,
  secValue,
  currencyLocale,
  actionText,
  children,
  text,
  min,
  max,
  id,
  loading,
}) {
  const formattedValue = CurrencyFormatter(value, currencyLocale, min, max);
  function content() {
    if (title === 'Total number of referrals') {
      return (
        <div id={id}>
          {
            loading
              ? <Skeleton variant="text" animation="wave" />
              : (
                <div className={styles.currency}>{formattedValue}</div>
              )
            }
        </div>
      );
    }
    return (
      <div id={id}>
        {
          loading
            ? <Skeleton variant="text" animation="wave" />
            : (
              <>
                <div className={styles.currency}>{formattedValue}</div>
                <p className={styles.symbol}>$</p>
              </>
            )
        }
      </div>
    );
  }
  return (
    <div className={styles.container}>
      <div className={styles.header}>{title}</div>
      <div className={styles.contentWrapper}>
        <div className={styles.content}>
          <div className={styles.display}>
            {!text && (
              content()
            )}
            {text && (
              <div className={styles.txt}>
                {text}
              </div>
            )}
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
