import { BalanceContainer } from '@merchant/app/modules/wallet/core/style';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

const BalanceDescription: FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <Box>
      <BalanceContainer variant="outlined">
        <Box display="flex" justifyContent="space-between">
          <Box>
            <Typography
              color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['200']}
            >
              {t('wallet.balanceConversions')}
            </Typography>
            <Typography
              variant="xxSmallMedium"
              color={(theme) =>
                (theme.palette.primary as ArzSepaarColor)['contrastText']
              }
              sx={{ opacity: '0.6' }}
            >
              {t('wallet.balanceConversionsText')}
            </Typography>
          </Box>
          <Box>
            <Button
              variant="outlined"
              onClick={() => navigate('/wallet/convert/')}
              disabled ={false}
            >
              {t('global.convert')}
            </Button>
          </Box>
        </Box>
      </BalanceContainer>
    </Box>
  );
};

export default BalanceDescription;
