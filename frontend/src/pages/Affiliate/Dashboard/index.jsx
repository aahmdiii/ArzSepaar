import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Box, Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import TipTextBox from '../../Invoice/Tip';
import WidgetCards from './WidgetCards';
import Statistics from './Statistics';
import Offers from './Offers';
import { shopsApi } from '../../../services/_shops';
import Description from '../../../components/Description';

export default function Dashboard({ setSelectedTab, setOpenWithdrawal }) {
  const { t } = useTranslation();
  const { defaultShop } = useSelector((state) => state.app);
  const dataForTipTextBox = {
    title: <Typography variant="xLarge" color="grayText.primary">{t('affiliate.affiliateProgram')}</Typography>,
    text: (
      <Box>
        <Box width="100%">
          <Description
            explain={t('affiliate.zionAffiliateProgram')}
            help={t('affiliate.readMore')}
          />
          <Typography variant="smallMedium" color="grayText.secondary">{t('affiliate.joinAffiliate')}</Typography>
        </Box>
        <Button variant="contained" disabled>
          {t('affiliate.becomePartner')}
        </Button>
      </Box>
    ),
  };
  const {
    mutate: getCards,
    data: cardsData,
    isLoading: cardDataLoading,
  } = shopsApi.useGetAffiliateStats();

  useEffect(() => {
    getCards();
  }, []);
  useEffect(() => {
    if (defaultShop) {
      getCards();
    }
  }, [defaultShop]);

  return (
    <Box width="100%">
      <Box display="flex" justifyContent="space-between" sx={{ flexWrap: { xs: 'wrap' } }}>
        <Box display="flex" flexDirection="column" width="100%">
          <TipTextBox data={dataForTipTextBox} />
          <WidgetCards
            data={cardsData?.data}
            loading={cardDataLoading}
            setSelectedTab={setSelectedTab}
            setOpenWithdrawal={setOpenWithdrawal}
          />
          <Statistics />
          <Offers />
        </Box>
      </Box>
    </Box>
  );
}
