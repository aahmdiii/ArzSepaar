import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import style from './index.module.scss';
import Button from '../../../components/elements/Button';
import PanelContentTableStatisticsDetails from '../PanelContent/PanelContentTable/PanelContentTableStatisticsDetails';
import { getNetworkPercentage, getSummary } from '../../../apis';
import PanelContentWidget from '../PanelContent/PanelContentWidget';
import ArrowRight from '../../../media/svg/green-arrow-right.svg';

export default function Wallet() {
  const [data, setData] = useState([]);
  const [dateGt] = useState();
  const [dateLt] = useState();
  const { defaultShop } = useSelector((state) => state.app);
  const [allTimes, setAllTimes] = useState(0);

  useEffect(() => {
    getNetworkPercentage(dateGt, dateLt).then((res) => {
      setData(res);
    });
  }, [defaultShop, dateGt, dateLt]);
  useEffect(() => {
    getSummary().then((res) => {
      setAllTimes(res.all_time);
    });
  });
  return (
    <div className={style.container}>
      <div className={style.widgetWrapper}>
        <PanelContentWidget title="Available balance" value={allTimes}>
          <Button title="Withdrawal" style={{ padding: 1, marginTop: 5, opacity: 0.5 }}>
            <img className={style.image} src={ArrowRight} alt="ArrowRight" />
          </Button>
        </PanelContentWidget>
        <div className={`${style.widgetDivider} display-small-up`} />
        <PanelContentWidget title="Hedge fund" type="hedgeFund">
          <Button
            title="Settings"
            style={{
              padding: 0,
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
        <PanelContentTableStatisticsDetails data={data} />
      </div>
    </div>
  );
}
