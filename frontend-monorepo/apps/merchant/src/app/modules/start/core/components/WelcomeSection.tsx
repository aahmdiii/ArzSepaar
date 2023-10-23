import { WarningBox } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CryptoItems from '@merchant/src/app/modules/start/core/components/CryptoItems';
import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

export const WelcomeSection: FC = () => {
  const { t } = useTranslation();
  return (
    <WarningBox>
      <Box
        display="flex"
        justifyContent="space-between"
        flexWrap="wrap"
        sx={{ flexDirection: { xs: 'column', lg: 'row' } }}
      >
        <Box sx={{ width: { lg: '30%', md: '100%' } }}>
          <Box mb={1}>
            <Typography variant="h2" fontWeight={700}>
              {t('start.welcome')}
            </Typography>
          </Box>
          <Box>
            <Typography variant="smallMedium" color="primary.contrastText">
              {t('start.textWelcome')}
            </Typography>
          </Box>
        </Box>
        <Box>
          <iframe
            width="100%"
            height="190px"
            src="https://www.youtube.com/embed/LSyJUHNySZo"
            title="YouTube video player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            style={{ borderRadius: '8px', borderWidth: 0 }}
          />
        </Box>
      </Box>
      <Box>
        <Box maxWidth="350px">
          <Typography variant="xLarge" color="primary.contrastText">
            {t('start.startReceivingTitle')}
          </Typography>
        </Box>
        <Box>
          <CryptoItems />
        </Box>
      </Box>
    </WarningBox>
  );
};
