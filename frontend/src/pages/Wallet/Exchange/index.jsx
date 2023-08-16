import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Divider,
  Typography,
}
  from '@mui/material';
import { ReactComponent as ArrowLeft } from '../../../media/svg/arrow-left.svg';
import { ContentPage } from '../../../components/Content/index';
import CustomSelect from '../../../components/CustomSelect';
import { FIXED_RATE } from '../../../configs/consts';
import CustomInput from '../../../components/CustomInput';

export default function Exchange({ setOpen }) {
  const { t } = useTranslation();
  return (
    <Box>
      <Box display="flex" alignItems="center" marginBottom="15px">
        <Button variant="text" colorText="black" onClick={() => setOpen(false)}>
          <ArrowLeft />
          <Typography variant="mediumSemiBold">{t('wallet.back')}</Typography>
        </Button>
      </Box>
      <Divider />
      <ContentPage sx={{ mt: 3 }}>
        <Box padding="15px">
          <Box display="flex" flexDirection="column">
            <Typography variant="xLarge" color="grayText.primary">
              {t('wallet.balanceExchange')}
            </Typography>
            <Typography sx={{ mt: 1 }} variant="smallMedium" color="grayText.secondary">
              {t('wallet.sellCryptocurrencies')}
            </Typography>
          </Box>
          <Box sx={{ mt: 3 }}>
            <Box>
              <Typography variant="largeBold" color="grayText.primary">
                {t('wallet.chooseCryptocurrencyForSale')}
              </Typography>
              <Box marginTop="10px" marginBottom="5px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
                <CustomSelect value="" options={FIXED_RATE} />
              </Box>
              <Typography variant="xxSmallMedium" color="grayText.secondary">
                {t('wallet.available')}
                : 0.13307635 ETH ≈ 245.43 $
              </Typography>
            </Box>
            <Box marginTop="30px">
              <Typography variant="largeBold" color="grayText.primary">
                {t('wallet.chooseCurrencyOfPurchase')}
              </Typography>
              <Box marginTop="10px" marginBottom="5px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
                <CustomSelect value="" options={FIXED_RATE} />
              </Box>
            </Box>
            <Box marginTop="30px">
              <Typography variant="largeBold" color="grayText.primary">
                {t('wallet.sellPrice')}
              </Typography>
              <Box marginTop="10px" marginBottom="5px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
                <CustomInput placeHolder="0,00" />
              </Box>
            </Box>
            <Box marginTop="30px">
              <Typography variant="largeBold" color="grayText.primary">
                {t('wallet.quantity')}
              </Typography>
              <Box marginTop="10px" marginBottom="5px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
                <CustomInput placeHolder="0,00" />
              </Box>
            </Box>
          </Box>
        </Box>
        <Divider />
        <Box padding="15px" marginTop="5px" display="flex" flexDirection="column">
          <Typography variant="xxSmallMedium" color="grayText.secondary">
            {t('wallet.afterThisAction')}
          </Typography>
          <Typography variant="xxSmallSemiBold" color="grayText.secondary" marginTop="5px">
            {t('wallet.networkFee')}
            : 0.00012338 ETH (0.24 $)
          </Typography>
          <Typography variant="largeBold" color="grayText.primary" marginTop="24px">
            {t('wallet.youReceive')}
          </Typography>
          <Typography variant="xLarge" color="grayText.alpha" marginTop="5px">
            0 ETH (0.00 $)
          </Typography>
          <Box>
            <Button variant="contained" color="greenBtn">
              <Typography variant="smallMedium">
                {t('wallet.createRequest')}
              </Typography>
            </Button>
          </Box>
        </Box>
      </ContentPage>
    </Box>
  );
}
