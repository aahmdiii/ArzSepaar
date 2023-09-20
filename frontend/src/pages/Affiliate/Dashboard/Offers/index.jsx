import React from 'react';
import { Box, Divider, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import mobile from './assets/mobile.png';
import laptop from './assets/laptop.png';
import { ContentPage } from '../../../../components/Content';

export default function Offers() {
  const { t } = useTranslation();
  return (
    <ContentPage style={{ marginTop: '10px' }}>
      <Box padding="15px" display="flex" flexDirection="column">
        <Typography variant="xLarge" color="grayText.primary">{t('affiliate.offersPartners')}</Typography>
        <Typography variant="smallMedium" color="grayText.secondary" marginTop="10px">
          {t('affiliate.dontMissDeals')}
        </Typography>
      </Box>
      <Divider />
      <Box display="flex" padding="15px" justifyContent="space-between" sx={{ flexWrap: { xs: 'wrap' } }}>
        <Box
          sx={{
            width: {
              xs: '100%',
              sm: '48%',
            },
          }}
          display="flex"
          flexDirection="column"
        >
          <img style={{ width: '100%', borderRadius: '8px', marginBottom: '10px' }} src={mobile} alt="mobile" />
          <Typography variant="largeBold" color="grayText.secondary">
            {t('affiliate.commissionPercentage')}
          </Typography>
          <Typography variant="smallMedium" color="grayText.secondary" sx={{ opacity: '0.7' }} mt="10px">
            {t('affiliate.whenInvite')}
          </Typography>
        </Box>
        <Box
          sx={{
            width: {
              xs: '100%',
              sm: '48%',
            },
            marginTop: {
              xs: '20px',
              sm: '0',
            },
          }}
          display="flex"
          flexDirection="column"
        >
          <img style={{ width: '100%', borderRadius: '8px', marginBottom: '10px' }} src={laptop} alt="laptop" />
          <Typography variant="largeBold" color="grayText.secondary">
            {t('affiliate.lowerCommission')}
          </Typography>
          <Typography variant="smallMedium" color="grayText.secondary" sx={{ opacity: '0.7' }} mt="10px">
            {t('affiliate.potentialReferral')}
          </Typography>
        </Box>
      </Box>
    </ContentPage>
  );
}
