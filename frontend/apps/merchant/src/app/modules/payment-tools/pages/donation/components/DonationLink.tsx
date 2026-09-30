import React, { FC, useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import FormControl from '@mui/material/FormControl';
import { InputLabelEmail } from '@merchant/app/modules/account/core/style';
import { FilledInputCallBack } from '@merchant/app/modules/settings/pages/general/core/style';
import RadioGroup from '@mui/material/RadioGroup';
import { FormControlLabelPaymentTab } from '@merchant/app/modules/settings/pages/payments/core/style';
import Radio from '@mui/material/Radio';
import Button from '@mui/material/Button';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import { useTranslation } from 'react-i18next';

export interface IDonationLink {
  slug: string;
}

const DonationLink: FC<IDonationLink> = ({ slug }) => {
  const { t } = useTranslation();
  const [buttonStyle, setButtonStyle] = useState('light');
  const [buttonName, setButtonName] = useState('');
  const myLink = `<a href=${
    import.meta.env.VITE_CHECKOUT
  }donation/${slug} target="_blank">${buttonName}</a>`;

  const iframeLink = `<iframe src='${import.meta.env.VITE_EMBEDS}donation/${slug}/' />`
  const embedCode = () => {
    const bgColor = buttonStyle === 'dark' ? 'green' : '#BCE954';
    const colorText = buttonStyle === 'dark' ? 'white' : 'black';
    return `<a href='${
      import.meta.env.VITE_CHECKOUT
    }donation/${slug}' style="text-align: center; display: block; padding: 10px; color: ${colorText}; text-decoration: none; background-color: ${bgColor}; border-radius: 11px " target="_blank">${buttonName}</a>`;
  };

  const copyToClipboard = useCallback((text: string) => {
    toast.success('Copy to clipboard');
    navigator.clipboard.writeText(text);
  }, []);
  return (
    <>
      <Box display={'flex'} flexDirection={'column'}>
        <Typography variant="largeBold">{t('donation.buttonName')}</Typography>
        <Typography
          variant="smallMedium"
          color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
          sx={{ marginTop: '10px' }}
        >
          {t('donation.placeThisCode')}
        </Typography>
      </Box>
      <Box>
        <FormControl fullWidth variant="filled" sx={{ mt: 2 }}>
          <InputLabelEmail variant="filled" shrink={true}>
            {t('donation.buttonName')}
          </InputLabelEmail>
          <FilledInputCallBack
            disableUnderline={true}
            value={buttonName}
            onChange={(event) => setButtonName(event.target.value)}
            placeholder={t('donation.pleaseEnterYourButtonName')}
          />
        </FormControl>
        <RadioGroup
          value={buttonStyle}
          onChange={(event) => setButtonStyle(event.target.value)}
        >
          <Box display="flex">
            <FormControlLabelPaymentTab
              value={'light'}
              control={<Radio checked={buttonStyle === 'light'}/>}
              label={t('global.light')}
            />
            <FormControlLabelPaymentTab
              value={'dark'}
              control={<Radio checked={buttonStyle === 'dark'}/>}
              label={t('donation.dark')}
            />
          </Box>
        </RadioGroup>
      </Box>
      <Box display={'flex'} flexDirection={'column'}>
        <Box
          sx={{ backgroundColor: '#F2FFF2', overflowWrap: 'anywhere' }}
          p={2}
          borderRadius={2}
        >
          <Typography>{myLink}</Typography>
          <Box>
            <Button
              variant={'outlined'}
              size={'small'}
              onClick={() => copyToClipboard(embedCode())}
            >
              {t('donation.copy')}
            </Button>
          </Box>
        </Box>
        <Typography variant="largeBold">{t('donation.embedCode')}</Typography>
        <Typography
          variant="smallMedium"
          color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
          sx={{ marginTop: '10px' }}
        >
          {t('donation.placeThisCode')}
        </Typography>
        <Box
          sx={{ backgroundColor: '#F2FFF2', overflowWrap: 'anywhere' }}
          p={2}
          borderRadius={2}
        >
          <Typography>
            {iframeLink}
          </Typography>
          <Box>
            <Button
              variant={'outlined'}
              size={'small'}
              onClick={() => copyToClipboard(iframeLink)}
            >
              {t('donation.copy')}
            </Button>
          </Box>
        </Box>
      </Box>

    </>
  );
};

export default DonationLink;
