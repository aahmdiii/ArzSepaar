import React from 'react';
import ReactTooltip from 'react-tooltip';
import { CoinColorsName } from '../../../../configs/consts';
import TooltipNetwork from './TooltipNetwork';
import styles from './index.module.scss';

export default function BoxMultiPercentage({ data }) {
  const bar = (idx) => <TooltipNetwork index={idx} data={data} />;
  return (
    <div className={styles.container}>
      {data?.map((item, index) => (
        <>
          <div
            data-for="soclose"
            data-tip={index}
            className={styles.coinStatics}
            key={item.currency + item.currency}
            style={{ width: `${item.percentage}%`, height: '100%', backgroundColor: CoinColorsName[item.currency] }}
          />
          <ReactTooltip
            className={styles.reactTooltipContainer}
            id="soclose"
            getContent={(i) => bar(i)}
            place="bottom"
            effect="solid"
          />
        </>
      ))}
    </div>
  );
}
