import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@mui/material';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import style from './index.module.scss';
import PanelContentWidget from '../../components/PanelContentWidget';
import ArrowRight from '../../media/svg/green-arrow-right.svg';
import Exchange from './Exchange';
import Withdrawal from './Withdrawal';
import { shopsApi } from '../../services/_shops';
import TableStatistics from './TableStatistics';

export default function Wallet() {
  const { defaultShop } = useSelector((state) => state.app);
  const [open, setOpen] = useState(false);
  const [openWithdrawal, setOpenWithdrawal] = useState(false);
  const { mutate: getBalance, data: balances } = shopsApi.useGetBalance();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const {
    mutate: getTotalInvoiceSummary,
    data: totalInvoiceSummary,
    isLoading: totalInvoiceSummaryLoading,
  } = shopsApi.useGetTotalInvoiceSummary();

  useEffect(() => {
    if (defaultShop) {
      getBalance();
      getTotalInvoiceSummary();
    }
  }, [defaultShop]);

  const hedgeFund = (
    <div className={style.hedgeFund}>
      {t('wallet.youHaveNotSetUp')}
    </div>
  );

  function page() {
    if (open) {
      return <Exchange setOpen={setOpen} />;
    }
    if (openWithdrawal) {
      return <Withdrawal setOpenWithdrawal={setOpenWithdrawal} />;
    }
    return (
      <div className={style.container}>
        <div className={style.widgetWrapper}>
          <PanelContentWidget
            title={t('wallet.estimatedBalance')}
            value={totalInvoiceSummary?.data.all_time}
            id="estimatedBalanceWallet"
            loading={totalInvoiceSummaryLoading}
          >
            <div>
              <Button variant="outlined" size="small" onClick={() => setOpenWithdrawal(true)}>
                {t('global.withdrawal')}
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
            </div>
          </PanelContentWidget>
          <div className={`${style.widgetDivider} display-small-up`} />
          <PanelContentWidget title={t('global.hedgeFund')} text={hedgeFund}>
            <div>
              <Button variant="outlined" size="small" onClick={() => navigate('/hedge_fund')}>
                {t('wallet.settings')}
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
            </div>
          </PanelContentWidget>
        </div>
        <div className={style.wrapper}>
          <div className={style.topSection}>
            <div className={style.textSection}>
              <span>
                {t('wallet.balanceConversions')}
              </span>
              <span className={style.exchange}>
                {t('wallet.hereYouCanExchange')}
              </span>
            </div>
            <div>
              <Button variant="outlined" onClick={() => setOpen(true)}>
                {t('wallet.exchange')}
              </Button>
            </div>
          </div>
        </div>
        <div className={style.bottom}>
          <div className={style.texts}>
            <span className={style.balance}>
              {t('wallet.availableBalance')}
            </span>
            <span className={style.availableBalance}>
              {t('wallet.yourAvailableBalance')}
            </span>
          </div>
          <TableStatistics list={balances?.data} />
        </div>
        <ToastContainer closeButton={false} />
      </div>
    );
  }
  return (
    page()
  );
}
