import React from 'react';
import { IMG } from '../../../../helpers/images';
import { CoinColors } from '../../../../configs/consts';
import styles from './TooltipNetwork.module.scss';

export default function TooltipNetwork({ data, index }) {
  return (
    <div className={styles.container}>
      <div className={styles.networkWrapper}>
        <img
          src={IMG[data[index]?.currency]}
          alt={data[index]?.currency}
          className={styles.coinIcon}
        />
        <h3 className={styles.coinName}>{`${data[index]?.currency} (${data[index]?.currency})`}</h3>
      </div>
      <div
        className={styles.divider}
        style={{ backgroundColor: CoinColors[data[index]?.currency] }}
      />
      <div>
        <h3 className={styles.coinInfo}>
          <pre>
            {`${data[index]?.sum}$${'  '}${data[index]?.percentage.toLocaleString('US-en', {
              maximumFractionDigits: 0,
            })}%`}
          </pre>
        </h3>
      </div>
    </div>
  );
}
