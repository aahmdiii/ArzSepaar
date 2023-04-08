import React from 'react';
import { IMG } from '../../../../../../helpers/images';
import { CoinColors } from '../../../../../../configs/consts';
import styles from './TooltipNetwork.module.scss';

export default function TooltipNetwork({ data, index }) {
  return (
    <div className={styles.container}>
      <div className={styles.networkWrapper}>
        <img
          src={IMG[data[index]?.currency_code]}
          alt={data[index]?.currency_code}
          className={styles.coinIcon}
        />
        <h3 className={styles.coinName}>{`${data[index]?.currency_code} (${data[index]?.network_name})`}</h3>
      </div>
      <div
        className={styles.divider}
        style={{ backgroundColor: CoinColors[data[index]?.currency_code] }}
      />
      <div>
        <h3 className={styles.coinInfo}>
          <pre>
            {`${data[index]?.network_total}$${'  '}${data[index]?.percent.toLocaleString('US-en', {
              maximumFractionDigits: 0,
            })}%`}
          </pre>
        </h3>
      </div>
    </div>
  );
}
