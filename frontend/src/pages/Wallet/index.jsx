import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Divider,
  Typography,
} from '@mui/material';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import PanelContentWidget from '../../components/PanelContentWidget';
import ArrowRight from '../../media/svg/green-arrow-right.svg';
import Withdrawal from './Withdrawal';
import { shopsApi } from '../../services/_shops';
import TableStatistics from './TableStatistics';
import { ContentPage } from '../../components/Content';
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
    <Typography variant="xxSmallMedium" color="grayText.secondary" sx={{ opacity: '0.6' }}>
      {t('wallet.youHaveNotSetUp')}
    </Typography>
  );

  function page() {
    if (open) {
      return <Convert setOpen={setOpen} />;
    }
    if (openWithdrawal) {
      return <Withdrawal setOpenWithdrawal={setOpenWithdrawal} />;
    }
    return (
      <Box width="100%" display="flex" flexDirection="column">
        <Box display="inline-flex" justifyContent="space-between" mb="20px" sx={{ flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
          <PanelContentWidget
            title={t('wallet.estimatedBalance')}
            value={estimatedBalanceData?.data.balance}
            id="estimatedBalanceWallet"
            loading={totalInvoiceSummaryLoading}
            max={8}
          >
            <Box>
              <Button sx={{ marginTop: '10px' }} variant="outlined" size="small" onClick={() => setOpenWithdrawal(true)}>
                {t('global.withdrawal')}
                <img width="20px" src={ArrowRight} alt="ArrowRight" />
              </Button>
            </Box>
          </PanelContentWidget>
          <Box width="2rem" />
          <PanelContentWidget title={t('global.autoConvert')} text={hedgeFund}>
            <Box>
              <Button sx={{ marginTop: '12px' }} variant="outlined" size="small" onClick={() => navigate('/hedge-fund')}>
                {t('wallet.settings')}
                <img width="20px" src={ArrowRight} alt="ArrowRight" />
              </Button>
            </Box>
          </PanelContentWidget>
        </Box>
        <ContentPage style={{ width: '100%', display: 'flex' }}>
          <Box display="flex" justifyContent="space-between" width="100%" padding="20px">
            <Box display="flex" flexDirection="column">
              <Typography variant="smallMedium" color="grayText.disable">
                {t('wallet.balanceConversions')}
              </Typography>
              <Typography marginTop="8px" variant="xxSmallMedium" color="grayText.secondary" sx={{ opacity: '0.6' }}>
                {t('wallet.hereYouCanExchange')}
              </Typography>
            </Box>
            <Box>
              <Button sx={{ marginTop: '0' }} variant="outlined" onClick={() => setOpen(true)}>
                {t('wallet.convert')}
              </Button>
            </Box>
          </Box>
        </ContentPage>
        <ContentPage
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            marginTop: '20px',
          }}
        >
          <Box display="flex" flexDirection="column" padding="20px">
            <Typography variant="xLarge" color="grayText.primary">
              {t('wallet.availableBalance')}
            </Typography>
            <Typography variant="smallMedium" color="grayText.secondary" mt="7px" sx={{ opacity: '0.6' }}>
              {t('wallet.yourAvailableBalance')}
            </Typography>
          </Box>
          <Divider />
          <TableStatistics list={balances?.data} />
          {balances?.data.count === 0 && !loading && (
            <Box
              display="flex"
              alignItems="center"
              flexDirection="column"
            >
              <NotFoundData style={{ width: '25%' }} />
              <Typography>{t('global.NotFoundData')}</Typography>
            </Box>
          )}
        </ContentPage>
      </Box>
    );
  }
  return (
    page()
  );
}
