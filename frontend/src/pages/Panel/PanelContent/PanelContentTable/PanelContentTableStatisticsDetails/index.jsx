import React from 'react';
import { CoinColors } from '../../../../../configs/consts';
import { IMG } from '../../../../../helpers/images';
import useWindowDimensions from '../../../../../helpers/windowDimensions';
import BoxPercentage from '../../../../../components/elements/BoxPercentage';
import styles from './index.module.scss';

const tableHead = [
  { title: 'Currency', flex: 1.15 },
  { title: 'Percent', flex: 2 },
  { title: 'Sum', flex: 1 },
];
const Counter = { item: 1 };

export default function PanelContentTableStatisticsDetails({ data }) {
  function textAlign(item) {
    if (item.title === 'Sum') {
      return 'end';
    }
    if (item.title === 'Percent') {
      return 'center';
    }
    return 'start';
  }
  const { width } = useWindowDimensions();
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
                  src={IMG[item.currency_code]}
                  alt={item.coin_name}
                  className={styles.iconCurrency}
                />
                <div className={styles.title6}>{` ${item.currency_code} ${width >= 480 ? `(${item.network_name})` : ''}`}</div>
              </div>
              <div className={`${styles.percentageWrapper} ${styles.title6}`}>
                {item.percent.toLocaleString('US-en', { maximumFractionDigits: 0 })}
                %
                <div className={styles.progressBarWrapper}>
                  <BoxPercentage percent={item.percent} color={CoinColors[item.currency_code]} />
                </div>
              </div>
              <div className={styles.title6b}>
                {`${item.network_total.toLocaleString('US-en').replace(',', ' ')} $`}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
