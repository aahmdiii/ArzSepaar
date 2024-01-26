import Box from '@mui/material/Box';
import {HeaderPage} from '@merchant/app/modules/wallet/core/components/HeaderPage';
import BalanceDescription from '@merchant/app/modules/wallet/core/components/BalanceDescription';
import BalanceDetailTable from '@merchant/app/modules/wallet/core/components/BalanceDetailTable';
import useApiHook from '@merchant/app/modules/wallet/core/useApiHook';

const Wallet = () => {

  const {estimatedBalances, balanceAvailableList, isLoadingBalance} = useApiHook();

  return (
    <Box display="flex" flexDirection="column" gap={4} mb={8} mt={2}>
      <HeaderPage balance={estimatedBalances.balance} />
      <BalanceDescription />
      <BalanceDetailTable dataTable={balanceAvailableList.data} isLoading={isLoadingBalance} />
    </Box>
  );
};

export default Wallet;
