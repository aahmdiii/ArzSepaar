import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import style from './index.module.scss';
import PanelContentWidget from '../../components/PanelContentWidget';
import ArrowRight from '../../media/svg/green-arrow-right.svg';
import Withdrawal from './Withdrawal';
import { shopsApi } from '../../services/_shops';
import TableStatistics from './TableStatistics';
import Convert from './Convert';
import { ReactComponent as NotFoundData } from '../../media/svg/not-found-data.svg';

export default function Wallet() {
  const { defaultShop } = useSelector((state) => state.app);
  const [open, setOpen] = useState(false);
  const [openWithdrawal, setOpenWithdrawal] = useState(false);
  const { mutate: getBalance, data: balances, isLoading: loading } = shopsApi.useGetBalance();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const {
    mutate: getEstimatedBalance,
    data: estimatedBalanceData,
    isLoading: totalInvoiceSummaryLoading,
  } = shopsApi.useGetEstimatedBalance();

  useEffect(() => {
    if (defaultShop) {
      getBalance();
      getEstimatedBalance();
    }
  }, [defaultShop]);

  const hedgeFund = (
    <div className={style.hedgeFund}>
      {t('wallet.youHaveNotSetUp')}
    </div>
  );

  function page() {
    if (open) {
      return <Convert setOpen={setOpen} />;
    }
    if (openWithdrawal) {
      return <Withdrawal setOpenWithdrawal={setOpenWithdrawal} />;
    }
    return (
      <div className={style.container}>
        <div className={style.widgetWrapper}>
          <PanelContentWidget
            title={t('wallet.estimatedBalance')}
            value={estimatedBalanceData?.data.balance}
            id="estimatedBalanceWallet"
            loading={totalInvoiceSummaryLoading}
            max={8}
          >
            <div>
              <Button variant="outlined" size="small" onClick={() => setOpenWithdrawal(true)}>
                {t('global.withdrawal')}
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
            </div>
          </PanelContentWidget>
          <div className={`${style.widgetDivider} display-small-up`} />
          <PanelContentWidget title={t('global.autoConvert')} text={hedgeFund}>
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
                {t('wallet.convert')}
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
          {balances?.data.count === 0 && !loading && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexDirection: 'column',
              }}
            >
              <NotFoundData style={{ width: '25%' }} />
              <Typography>{t('global.NotFoundData')}</Typography>
            </div>
          )}
        </div>
        <ToastContainer closeButton={false} />
      </div>
    );
  }
  return (
    page()
  );
}
