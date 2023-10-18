import {BalanceContainer} from '@merchant/src/app/modules/wallet/core/style';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import {FC} from 'react';
import {useTranslation} from 'react-i18next';

const BalanceDescription:FC = () => {
  const {t} = useTranslation();
  return (
    <>
      <Box>
        <BalanceContainer variant="outlined">
          <Box display="flex" justifyContent="space-between">
            <Box>
              <Typography>
                {t('wallet.balanceConversions')}
              </Typography>
              <Typography>
                {t('wallet.balanceConversionsText')}
              </Typography>
            </Box>
            <Box>
              <Button variant="outlined">
                {t('global.convert')}
              </Button>
            </Box>
          </Box>
        </BalanceContainer>
      </Box>
    </>
  )
}

export default BalanceDescription;
