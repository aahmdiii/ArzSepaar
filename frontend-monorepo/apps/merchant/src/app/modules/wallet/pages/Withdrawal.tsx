import React, {FC} from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {useTranslation} from 'react-i18next';
import {ContentPage} from '@merchant/src/app/modules/wallet/core/style';
import {useNavigate} from 'react-router-dom';
import ArrowLeftIcon from '@new-zion/assets/svg/arrow-left.svg';
import {ZionSelect} from '@new-zion/theme-ui';

const Withdrawal:FC = () =>  {
  const selectOptions = [
    {
      label: 'currency',
      value: 'currency1'
    },
    {
      label: 'currency',
      value: 'name'
    },
  ];
  const {t} = useTranslation();
  const navigate = useNavigate();
  return (
    <Box mt={2}>
      <Box display="flex" alignItems="center" marginBottom="15px">
        <Button variant="text" sx={{ p: 0 }} onClick={() => navigate('/wallet')}>
          <Typography variant="mediumSemiBold" color="black" display="flex" alignItems="center" >
            <ArrowLeftIcon />
            {t('global.back')}
          </Typography>
        </Button>
      </Box>
      <Divider />
      <ContentPage sx={{ mt: 3 }}>
        <Box padding="15px">
          <Box display="flex" flexDirection="column">
            <Typography variant="xLarge" color="grayText.primary" textTransform="capitalize">
              {t('global.withdrawal')}
            </Typography>
            <Typography sx={{ mt: 1, opacity: '0.6' }} variant="smallMedium" color="grayText.secondary">
              {t('wallet.withdrawYourMoney')}
            </Typography>
          </Box>
          <Box sx={{ mt: 3 }}>
            <Box>
              <Typography variant="largeBold" color="grayText.primary">
                {t('wallet.chooseCryptocurrency')}
              </Typography>
              <Box marginTop="10px" marginBottom="5px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
                <ZionSelect value="currency1" options={selectOptions} callback={() => console.log('red')} />
              </Box>
              <Typography variant="xxSmallMedium" color="grayText.secondary">
                {t('wallet.available')}:
                      4
                      $
              </Typography>
            </Box>
            <Box marginTop="20px">
              <Typography variant="largeBold" color="grayText.primary">
                {t('wallet.walletAddress')}
              </Typography>
              <Box marginTop="10px" marginBottom="5px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
                <TextField
                  placeholder={t('wallet.walletAddress')}
                  onChange={(value) => console.log(value)}
                />
              </Box>
            </Box>
          </Box>
        </Box>
        <Divider />
        <Box padding="15px" display="flex" flexDirection="column">
          <Box>
            <Typography variant="largeBold" color="grayText.primary">
              {t('global.amount')}
            </Typography>
            <Box marginTop="10px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
              <TextField placeholder={t('wallet.withdrawalAmount')} onChange={(value) => console.log(value)} />
            </Box>
            <Typography variant="xxSmallMedium" color="grayText.secondary">
              {t('wallet.networkFee')}:
                    2
                    $
            </Typography>
          </Box>
          <Box marginTop="30px">
            <Typography variant="largeBold" color="grayText.primary">
              {t('wallet.note')}
            </Typography>
            <Box width="55%" marginTop="10px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
              <TextField
                variant="outlined"
                placeholder={t('wallet.noteOptional')}
                multiline
                maxRows={4}
              />
            </Box>
          </Box>
        </Box>
        <Divider />
        <Box padding="15px" display="flex" flexDirection="column">
          <Typography variant="xxSmallMedium" color="grayText.secondary">
            {t('wallet.afterThisAction')}
          </Typography>
          <Typography variant="xxSmallSemiBold" color="grayText.secondary" marginTop="5px">
            {t('wallet.networkFee')}:
                  1
                  $
          </Typography>
          <Typography variant="largeBold" color="grayText.primary" marginTop="20px">
            {t('wallet.youReceive')}
          </Typography>
          <Typography variant="xLarge" color="grayText.alpha" marginTop="5px" sx={{ wordBreak: 'break-all' }}>
                  4
                  $
          </Typography>
          <Box>
            <Button variant="contained" onClick={() => console.log('request')}>
              <Typography variant="smallMedium" color="white">
                {t('global.withdrawal')}
              </Typography>
            </Button>
          </Box>
        </Box>
      </ContentPage>
    </Box>
  );
}


export default Withdrawal;
