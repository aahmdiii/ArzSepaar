import React, { useEffect, useState } from 'react';
import { Button } from '@mui/material';
import { useSelector } from 'react-redux';
import style from './index.module.scss';
import TableStatistics from './TableStatistics';
import PanelContentWidget from '../../components/PanelContentWidget';
import ArrowRight from '../../media/svg/green-arrow-right.svg';
import Exchange from './Exchange';
import Withdrawal from './Withdrawal';
import HedgeFund from '../Settings/HedgeFund';
import { shopsApi } from '../../services/_shops';

export default function Wallet() {
  const { defaultShop } = useSelector((state) => state.app);
  const [open, setOpen] = useState(false);
  const [openWithdrawal, setOpenWithdrawal] = useState(false);
  const [openHedgeFund, setOpenHedgeFund] = useState(false);

  const { mutate: getBalance, data: balances } = shopsApi.useGetBalance();

  const {
    mutate: getTotalInvoiceSummary,
    data: totalInvoiceSummary,
  } = shopsApi.useGetTotalInvoiceSummary();

  useEffect(() => {
    if (defaultShop) {
      getBalance();
      getTotalInvoiceSummary();
    }
  }, [defaultShop]);

  const hedgeFund = (
    <div className={style.hedgeFund}>
      You haven&apos;t set up your hedge fund yet. Please,
      go to settings and choose parameters you&apos;d
      like to have for hedging.
    </div>
  );

  function page() {
    if (open) {
      return <Exchange setOpen={setOpen} />;
    }
    if (openWithdrawal) {
      return <Withdrawal setOpenWithdrawal={setOpenWithdrawal} />;
    }
    if (openHedgeFund) {
      return <HedgeFund />;
    }
    return (
      <div className={style.container}>
        <div className={style.widgetWrapper}>
          <PanelContentWidget title="Estimated Balance" value={totalInvoiceSummary?.data ? totalInvoiceSummary?.data.all_time : '0'} id="estimatedBalanceWallet">
            <div>
              <Button variant="outlined" size="small" onClick={() => setOpenWithdrawal(true)}>
                Withdrawal
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
            </div>
          </PanelContentWidget>
          <div className={`${style.widgetDivider} display-small-up`} />
          <PanelContentWidget title="Hedge fund" text={hedgeFund}>
            <div>
              <Button variant="outlined" size="small" onClick={() => setOpenHedgeFund(true)}>
                Settings
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
            </div>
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
              <Button variant="outlined" onClick={() => setOpen(true)}>
                Exchange
              </Button>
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
          <TableStatistics data={balances?.data} />
        </div>
      </div>
    );
  }
  return (
    page()
  );
}
