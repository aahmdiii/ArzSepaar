import {FC, useCallback} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CopyIcon from '@new-zion/assets/svg/copyMini.svg';
import SvgIcon from '@mui/material/SvgIcon';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import {useTranslation} from 'react-i18next';

const LastSection:FC = () => {
  const { t } = useTranslation();
  const copyToClipboard = useCallback(
    (text:string) => {
      navigator.clipboard.writeText(text);
    },
    [],
  );

  return (
    <Box my={3} mb={6}>
      <ZionBaseCard isLine={true} title={t('settings.general.shopSetting')} description={t('settings.general.footerDescription')}>
        <Box paddingX={3} mt={2}>
          <Typography variant="largeBold">
            {t('settings.general.shopId')}
          </Typography>
          <Box
            display="flex"
            alignItems="center"
            width={{ lg: '37%', xs: '100%' }}
            sx={{ cursor: 'pointer' }}
            onClick={() => copyToClipboard('81900ec9-0dae-461c-99b0-834396634a6f')}
          >
            <Typography variant="xLarge" color='success.400'>
              81900ec9-0dae-461c-99b0-834396634a6f
            </Typography>
            <SvgIcon sx={{ width: '20px', height: '20ppx' }}>
              <CopyIcon />
            </SvgIcon>
          </Box>
        </Box>
        <Divider />
        <Box paddingX={3} mt={2} pb={3}>
          <Box display="flex" justifyContent="space-between">
            <Box>
              <Typography variant="largeBold">
                {t('settings.general.apiKey')}
              </Typography>
              <Typography display="flex" flexWrap="wrap" mt={1} mb={2}>
                {t('settings.general.apiKeyDescription')}
                <Typography color="success.400">
                  {t('settings.general.apiCheck')}
                </Typography>
              </Typography>
              <Typography variant="xLarge" color='success.400'>
                81900ec9-0dae-461c-99b0-834396634a6f
              </Typography>
            </Box>
            <Box>
              <Button variant="contained">
                {t('settings.general.createApiKey')}
              </Button>
            </Box>
          </Box>
        </Box>
      </ZionBaseCard>
    </Box>
  )
}

export default LastSection;
