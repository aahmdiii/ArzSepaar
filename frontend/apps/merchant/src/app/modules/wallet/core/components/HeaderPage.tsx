import { FC } from 'react';
import Box from '@mui/material/Box';
import { WidgetCard } from '@new-arzsepaar/theme-ui';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import SvgIcon from '@mui/material/SvgIcon';
import RightArrowIcon from '@new-arzsepaar/assets/svg/arrow-right.svg';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { WalletWidgetContainer } from '@merchant/app/modules/wallet/core/style';
import Skeleton from '@mui/material/Skeleton';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import {Separator} from '@new-arzsepaar/theme-ui';

export interface IHeaderPage {
  balance: string | number;
}

export const HeaderPage: FC<IHeaderPage> = ({ balance }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  return (
    <WalletWidgetContainer>
      <Box sx={{ width: { lg: '50%', md: '100%' } }}>
        <WidgetCard title={t('wallet.estimated')}>
          <Box
            display="flex"
            flexDirection="column"
            justifyContent="space-between"
            height="88px"
          >
            <Typography variant="xLarge">
              {balance ? (
                <Box display="flex">
                  {Separator(balance)}<Typography variant="xLargeMedium">$</Typography>
                </Box>
              ) : (
                <Skeleton variant="rectangular" width={150} animation="wave" />
              )}
            </Typography>
            <Box>
              <Button
                variant="outlined"
                size="small"
                onClick={() => navigate('/wallet/withdrawal')}
              >
                {t('global.withdrawal')}
                <SvgIcon sx={{ width: '15px', ml: 0.5 }}>
                  <RightArrowIcon />
                </SvgIcon>
              </Button>
            </Box>
          </Box>
        </WidgetCard>
      </Box>
      <Box sx={{ width: { lg: '50%', md: '100%' } }}>
        <WidgetCard title={t('global.autoConvert')}>
          <Box
            display="flex"
            flexDirection="column"
            justifyContent="space-between"
            height="88px"
            onClick={() => navigate('/settings/auto-convert')}
          >
            <Typography
              variant="xxSmallMedium"
              color={(theme) =>
                (theme.palette.primary as ArzSepaarColor)['contrastText']
              }
              sx={{ opacity: '0.6' }}
            >
              {t('wallet.autoConvertText')}
            </Typography>
            <Box>
              <Button variant="outlined" size="small">
                {t('global.setting')}
                <SvgIcon sx={{ width: '15px', ml: 0.5 }}>
                  <RightArrowIcon />
                </SvgIcon>
              </Button>
            </Box>
          </Box>
        </WidgetCard>
      </Box>
    </WalletWidgetContainer>
  );
};
