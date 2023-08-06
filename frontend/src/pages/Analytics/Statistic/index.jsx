import React from 'react';
import { useTranslation } from 'react-i18next';
import { CoinColorsName } from '../../../configs/consts';
import { IMG } from '../../../helpers/images';
import BoxPercentage from '../../../components/BoxPercentage';
import styles from './index.module.scss';

export default function Statistic({ data }) {
  const { t } = useTranslation();
  const tableHead = [
    { title: `${t('global.currency')}`, flex: 1.15 },
    { title: `${t('analytics.percent')}`, flex: 2 },
    { title: `${t('global.sum')}`, flex: 1 },
  ];
  const Counter = { item: 1 };
  function textAlign(item) {
    if (item.title === `${t('global.sum')}`) {
      return 'end';
    }
    if (item.title === 'Percent') {
      return 'center';
    }
    return 'start';
  }
  return (
    <div className={styles.container}>
      <div className={styles.tableHeadWrapper}>
        {tableHead.map((item) => (
          <div
            className={styles.tableHead}
            style={{
              flex: item.flex,
              textAlign: textAlign(item),
            }}
            key={item.title}
          >
            {item.title}
          </div>
        ))}
      </div>
      <div className={styles.tableContentWrapper}>
        {data?.map((item) => {
          Counter.item += 1;
          return (
            <div className={`${styles.tableRow} ${Counter.item % 2 === 0 ? styles.darkBg : ''}`} key={Math.random()}>
              <div className={styles.currencyDetailWrapper}>
                <img
                  src={IMG[item.currency]}
                  alt={item.currency}
                  className={styles.iconCurrency}
                />
                <div className={styles.title6}>{` ${item.currency}`}</div>
              </div>
              <div className={`${styles.percentageWrapper} ${styles.title6}`}>
                {item.percentage.toLocaleString('US-en', { maximumFractionDigits: 0 })}
                %
                <div className={styles.progressBarWrapper}>
                  <BoxPercentage percent={item.percentage} color={CoinColorsName[item.currency]} />
                </div>
              </div>
              <div className={styles.title6b}>
                {`${item.sum.toLocaleString('US-en').replace(',', ' ')} $`}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
