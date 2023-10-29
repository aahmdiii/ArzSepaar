import {FC, useCallback} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CopyIcon from '@new-zion/assets/svg/copyMini.svg';
import SvgIcon from '@mui/material/SvgIcon';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import {useTranslation} from 'react-i18next';
import Skeleton from '@mui/material/Skeleton';
import shop from '@support/app/modules/shops/pages/details/components/Shop';

export interface ILastSection {
  apiKey: string,
  shopId: string | undefined
}

const LastSection:FC<ILastSection> = ({ apiKey, shopId }) => {
  const { t } = useTranslation();
  const copyToClipboard = useCallback(
    (text:string | undefined) => {
      if (typeof text === 'string') {
        navigator.clipboard.writeText(text);
      }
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
            onClick={() => copyToClipboard(shopId)}
          >
            <Typography variant="xLarge" color='success.400'>
              {shopId != undefined ? shopId : <Skeleton/>}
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
                {apiKey !== undefined ? apiKey : <Skeleton/>}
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
