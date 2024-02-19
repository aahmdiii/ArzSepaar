import React, { FC, useCallback } from 'react';
import { ZionBaseCard } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CopyIcon from '@new-zion/assets/svg/copyMini.svg';
import SvgIcon from '@mui/material/SvgIcon';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';
import Skeleton from '@mui/material/Skeleton';
import TokenTable from '@merchant/app/modules/settings/pages/general/core/components/TokenTable';
import { ITokenListItem } from '@merchant/app/modules/settings/pages/general/core/model';
import CircularProgress from '@mui/material/CircularProgress';
import { ZionColor } from '@mui/material/styles/createPalette';
import { toast } from 'react-toastify';
import Link from '@mui/material/Link';

export interface ILastSection {
  shopId: string | undefined;
  hmacSecret: string | undefined | null;
  tokenList: ITokenListItem[];
  isLoading: boolean;
  callbackGenerate: () => void;
  isLoadingGenerate: boolean;
  isDisableButton: boolean
}

const LastSection: FC<ILastSection> = ({
  shopId,
  hmacSecret,
  isLoading,
  tokenList,
  callbackGenerate,
  isLoadingGenerate,
  isDisableButton
}) => {
  const { t } = useTranslation();
  const copyToClipboard = useCallback((text: string | undefined) => {
    if (typeof text === 'string') {
      navigator.clipboard.writeText(text);
      toast.success('Copy to clipboard');
    }
  }, []);

  return (
    <Box my={3} mb={6}>
      <ZionBaseCard
        isLine={true}
        title={t('settings.general.shopSetting')}
        description={t('settings.general.footerDescription')}
        moreDescription={t('settings.general.footerMoreDescription')}
      >
        <Box paddingX={3} mt={2}>
          <Typography variant="largeBold">
            {t('settings.general.shopId')}
          </Typography>
          <Box
            display="flex"
            alignItems="center"
            sx={{ cursor: 'pointer' }}
            onClick={() => copyToClipboard(shopId)}
          >
            <Typography variant="xLarge" color="success.main">
              {shopId != undefined ? shopId : <Skeleton />}
            </Typography>
            <SvgIcon sx={{ width: '20px', opacity: '0.6' }}>
              <CopyIcon />
            </SvgIcon>
          </Box>
        </Box>
        <Box paddingX={3} mt={2}>
          <Typography variant="largeBold">HMAC secret</Typography>
          <Box
            display="flex"
            alignItems="center"
            sx={{ cursor: 'pointer' }}
            onClick={() => copyToClipboard(hmacSecret ? hmacSecret : '')}
          >
            <Typography variant="xLarge" color="success.main" sx={{wordBreak: 'break-all'}}>
              {hmacSecret == null ? 'Not Found' : hmacSecret}
            </Typography>
            <SvgIcon sx={{ width: '20px', opacity: '0.6' }}>
              <CopyIcon />
            </SvgIcon>
          </Box>
        </Box>
        <Divider />
        <Box mt={2} pb={3}>
          <Box
            display="flex"
            justifyContent="space-between"
            flexWrap="wrap"
            paddingX={3}
            pb={2}
          >
            <Box>
              <Typography variant="largeBold">
                {t('settings.general.apiKey')}
              </Typography>
              <Typography
                display="flex"
                flexWrap="wrap"
                mt={1}
                variant="smallMedium"
                color={(theme) =>
                  (theme.palette.primary as ZionColor)['contrastText']
                }
              >
                {t('settings.general.apiKeyDescription')}
                <Link
                  href={import.meta.env.VITE_SWAGGER}
                  underline="none"
                  target="_blank"
                  variant="smallSemiBold"
                >
                  &nbsp;{t('settings.general.apiCheck')}
                </Link>
              </Typography>
            </Box>
            <Box>
              <Button
                variant="contained"
                onClick={callbackGenerate}
                disabled={isLoadingGenerate || isDisableButton}
              >
                {isLoadingGenerate ?
                  (<CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />)
                  : (
                    t('settings.general.createApiKey')
                  )}
              </Button>
            </Box>
          </Box>
          <Divider />
          <TokenTable tokenList={tokenList} count={1} isLoading={isLoading} />
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default LastSection;
