import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import style from './index.module.scss';
import Button from '../../../components/elements/Button';
import PanelContentTableStatisticsDetails from '../PanelContent/PanelContentTable/PanelContentTableStatisticsDetails';
import { getNetworkPercentage } from '../../../apis';

export default function Wallet() {
  const [data, setData] = useState([]);
  const [dateGt] = useState();
  const [dateLt] = useState();
  const { defaultShop } = useSelector((state) => state.app);

  useEffect(() => {
    getNetworkPercentage(dateGt, dateLt).then((res) => {
      setData(res);
    });
  }, [defaultShop, dateGt, dateLt]);
  return (
    <div className={style.container}>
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
            <Button title="Exchange" />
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
