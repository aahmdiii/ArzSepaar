import React, {FC, useCallback, useState} from 'react';
import {ZionBaseCard, ZionModal, ZionSelect} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import SvgIcon from '@mui/material/SvgIcon';
import CopyIcon from '@new-zion/assets/svg/copyMini.svg';
import {toast} from 'react-toastify';
import Button from '@mui/material/Button';
import RadioGroup from '@mui/material/RadioGroup';
import {FormControlLabelPaymentTab} from '@merchant/src/app/modules/settings/pages/payments/core/style';
import Radio from '@mui/material/Radio';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import FilledInput from '@mui/material/FilledInput';
import InputAdornment from '@mui/material/InputAdornment';
import {useTranslation} from 'react-i18next';

export const selectOption = [
  {
    label: '184XKMF-VBSMTBJ-P9XDYXA-VCBVT14',
    value: '2'
  }
]


const PosTerminal:FC = () => {
  const { t } = useTranslation();
  const [ openModal, setOpenModal ] = useState<boolean>(false);
  const copyToClipboard = useCallback(
    (text:string) => {
      toast.success('Copy to clipboard')
      navigator.clipboard.writeText(text);
    },
    [],
  );

  return (
    <>
      <ZionBaseCard
        title="analytics.posPage.title"
        description="analytics.posPage.describe"
        moreDescription={t('analytics.posPage.moreDescribe')}
        isLine
      >
        <Box display="flex" flexDirection="column" padding={3} lineHeight="45px">
          <Box>
            <Typography variant="mediumBold">
              {t('analytics.posPage.apiKey')}
            </Typography>
            <Typography variant="body1">
              {t('analytics.posPage.apiKeyDescription')}
            </Typography>
            <Typography variant="xLarge" color="success.400">
              184XKMF-VBSMTBJ-P9XDYXA-VCBVT14
            </Typography>
          </Box>
          <Box>
            <Typography variant="mediumBold">
              {t('analytics.posPage.pageStyle')}
            </Typography>
            <Typography variant="body1">
              {t('analytics.posPage.pageStyleDescribe')}
            </Typography>
            <Typography variant="xLarge" color="success.400">
              {t('global.light')}
            </Typography>
          </Box>
          <Box>
            <Typography variant="mediumBold">
              {t('analytics.posPage.pageLink')}
            </Typography>
            <Typography variant="body1">
              {t('analytics.posPage.pageLinkDescribe')}
            </Typography>
            <Box display="flex" alignItems="center" gap={1} sx={{ cursor: 'pointer' }} onClick={() => copyToClipboard('https://zion.ae/pos-terminal/hbn783i')}>
              <Typography variant="xLarge" color="success.400">
                https://zion.ae/pos-terminal/hbn783i
              </Typography>
              <SvgIcon>
                <CopyIcon />
              </SvgIcon>
            </Box>
          </Box>
          <Box>
            <Button variant='text' disableRipple size="small" sx={{ display: 'block', textAlign: 'start' }} onClick={() => setOpenModal(true)}>
              Edit
            </Button>
          </Box>
        </Box>
      </ZionBaseCard>
      <ZionModal setIsOpen={setOpenModal} isOpen={openModal} minWidth="50%" >
        <Box display="flex" flexDirection="column">
          <Box lineHeight={1} display="flex" flexDirection="column" gap={1}>
            <Typography variant="xLarge">
              Edit POS terminal link
            </Typography>
            <Typography variant="medium">
              This link allows you to receive your payments in cryptocurrencies offline.
            </Typography>
          </Box>
          <Box display="flex" flexDirection="column" mt={4} lineHeight={2}>
            <Typography variant="mediumBold">
          API key
            </Typography>
            <Typography variant="medium">
          Please choose one of these API keys available for this link
            </Typography>
            <Box mt={2} width={{ xs: '100%', lg: '55%' }}>
              <ZionSelect options={selectOption} value='2' callback={() => console.log('0')} />
            </Box>
          </Box>
          <Box display="flex" flexDirection="column" mt={4} lineHeight={2}>
            <Typography variant="mediumBold">
              Page style
            </Typography>
            <Typography variant="medium">
              You can choose between light and dark theme
            </Typography>
            <Box mt={2} width={{ xs: '100%', lg: '55%' }}>
              <RadioGroup
                value='light'
              >
                <Box display="flex" justifyContent="start">
                  <FormControlLabelPaymentTab value="light" control={<Radio />} label="Light" />
                  <FormControlLabelPaymentTab value="dark" control={<Radio />} label="Dark" />
                </Box>
              </RadioGroup>
            </Box>
          </Box>
          <Box display="flex" flexDirection="column" mt={2}>
            <Typography variant="mediumBold">
              Page
            </Typography>
            <Typography variant="medium">
              You can choose between light and dark theme
            </Typography>
            <Box mt={2} width={{ xs: '100%', lg: '55%' }}>
              <FormControl fullWidth variant="filled">
                <InputLabel>Referral link</InputLabel>
                <FilledInput
                  startAdornment={
                    (
                      <InputAdornment position="start">
                        https://zion.ae/pos-terminal/
                      </InputAdornment>
                    )
                  }
                />
              </FormControl>
            </Box>
            <Box display="flex" gap={2} mt={2}>
              <Button variant="contained">
                Save Link
              </Button>
              <Button variant="text" color="error">
                Cancel
              </Button>
            </Box>
          </Box>
        </Box>
      </ZionModal>
    </>
  )
}

export default PosTerminal;
