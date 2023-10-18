import Box from '@mui/material/Box';
import {HeaderPage} from '@merchant/src/app/modules/wallet/core/components/HeaderPage';
import BalanceDescription from '@merchant/src/app/modules/wallet/core/components/BalanceDescription';
import BalanceDetailTable from '@merchant/src/app/modules/wallet/core/components/BalanceDetailTable';
import {rows} from '../core/constant';

const Wallet = () => {

  return (
    <Box  display="flex" flexDirection="column" gap={4} mb={8} mt={2}>
      <HeaderPage balance={0} />
      <BalanceDescription />
      <BalanceDetailTable dataTable={rows} />
    </Box>
  )
};

export default Wallet;
