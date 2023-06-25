import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import style from './index.module.scss';
import Button from '../../../components/elements/Button';
import TableStatistics from './TableStatistics';
import { balance, getSummary } from '../../../apis';
import PanelContentWidget from '../../../components/elements/PanelContentWidget';
import ArrowRight from '../../../media/svg/green-arrow-right.svg';

export default function Wallet() {
  const [data, setData] = useState([]);
  const { defaultShop } = useSelector((state) => state.app);
  const [allTimes, setAllTimes] = useState(0);

  useEffect(() => {
    balance().then((res) => {
      setData(res);
    });
  }, [defaultShop]);
  useEffect(() => {
    getSummary().then((res) => {
      setAllTimes(res.all_time);
    });
  });

  const hedgeFund = (
    <div className={style.hedgeFund}>
      You haven&apos;t set up your hedge fund yet. Please,
      go to settings and choose parameters you&apos;d
      like to have for hedging.
    </div>
  );
  return (
    <div className={style.container}>
      <div className={style.widgetWrapper}>
        <PanelContentWidget title="Available balance" value={allTimes}>
          <Button smallTitle="Withdrawal" style={{ padding: '0 5px', marginTop: 5, opacity: 0.5 }}>
            <img className={style.image} src={ArrowRight} alt="ArrowRight" />
          </Button>
        </PanelContentWidget>
        <div className={`${style.widgetDivider} display-small-up`} />
        <PanelContentWidget title="Hedge fund" text={hedgeFund}>
          <Button
            smallTitle="Settings"
            style={{
              padding: '0 5px',
              marginTop: 5,
              fontsize: 12,
              opacity: 0.5,
            }}
          >
            <img className={style.image} src={ArrowRight} alt="ArrowRight" />
          </Button>
        </PanelContentWidget>
      </div>
      <div className={style.wrapper}>
        <div className={style.topSection}>
          <div className={style.textSection}>
            <span>
              Balance conversions
            </span>
            <span className={style.exchange}>
              Here you can manually exchange you cryptocurrencies from hedge fund
            </span>
          </div>
          <div>
            <Button title="Exchange" style={{ opacity: 0.5 }} />
          </div>
        </div>
      </div>
      <div className={style.bottom}>
        <div className={style.texts}>
          <span className={style.balance}>
            Available balance
          </span>
          <span className={style.availableBalance}>
            Here you can see your current available balance divided by currency
          </span>
        </div>
        <TableStatistics data={data} />
      </div>
    </div>
  );
}
