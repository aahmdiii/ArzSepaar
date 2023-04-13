import React from 'react';
import ReactTooltip from 'react-tooltip';
import { CoinColors } from '../../../../../../configs/consts';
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
            key={item.currency_code + item.network_name}
            style={{ width: `${item.percent}%`, height: '100%', backgroundColor: CoinColors[item.currency_code] }}
          />
          <ReactTooltip
            className={styles.reactTooltipContainer}
            id="soclose"
            getContent={() => bar(index)}
            place="bottom"
            effect="solid"
          />
        </>
      ))}
    </div>
  );
}
