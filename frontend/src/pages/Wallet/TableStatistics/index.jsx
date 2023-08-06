import React from 'react';
import { useTranslation } from 'react-i18next';
import { IMG } from '../../../helpers/images';
import styles from './index.module.scss';

export default function TableStatistics({ data }) {
  const { t } = useTranslation();

  const tableHead = [
    { title: `${t('global.currency')}`, flex: 1.15 },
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
            <div id={item.currency_name} className={`${styles.tableRow} ${Counter.item % 2 === 0 ? styles.darkBg : ''}`} key={Math.random()}>
              <div className={styles.currencyDetailWrapper}>
                <img
                  src={IMG[item.currency_name]}
                  alt={item.currency_name}
                  className={styles.iconCurrency}
                />
                <div className={styles.title6}>{` ${item.currency_name} `}</div>
              </div>
              <div className={styles.title6b}>
                {`${item.balance.toLocaleString('US-en').replace(',', ' ')}`}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
