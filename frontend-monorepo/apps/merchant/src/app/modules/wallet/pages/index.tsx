import Box from '@mui/material/Box';
import {HeaderPage} from '@merchant/app/modules/wallet/core/components/HeaderPage';
import BalanceDescription from '@merchant/app/modules/wallet/core/components/BalanceDescription';
import BalanceDetailTable from '@merchant/app/modules/wallet/core/components/BalanceDetailTable';
import {walletApi} from '@merchant/app/modules/wallet/core/services';
import {useContext, useEffect} from 'react';
import {Shop} from '@merchant/app/routing/PrivateRoutes';

export interface IEstimatedBalance {
  balance: string,
}
const Wallet = () => {
  const shopId = useContext(Shop);
  const {
    mutate: getEstimatedBalance,
    data: estimatedBalance
  } = walletApi.useGetEstimatedBalance();
  const {
    mutate: useGetUserBalance,
    data: balanceAvailableList = { data: [] }
  } = walletApi.useGetBalanceAvailable();


  useEffect(() => {
    if (shopId) { // Check if shopId is defined
      getEstimatedBalance({ id: shopId.id });
      // eslint-disable-next-line react-hooks/rules-of-hooks
      useGetUserBalance({ id: shopId.id });
    }
  }, []);

  const estimatedBalances:IEstimatedBalance = {
    balance: estimatedBalance ? estimatedBalance.data.balance : 0,
  };
  return (
    <Box  display="flex" flexDirection="column" gap={4} mb={8} mt={2}>
      <HeaderPage balance={estimatedBalances.balance} />
      <BalanceDescription />
      <BalanceDetailTable dataTable={balanceAvailableList.data} />
    </Box>
  )
};

export default Wallet;
