import Box from '@mui/material/Box';
import {HeaderPage} from '@merchant/app/modules/wallet/core/components/HeaderPage';
import BalanceDescription from '@merchant/app/modules/wallet/core/components/BalanceDescription';
import BalanceDetailTable from '@merchant/app/modules/wallet/core/components/BalanceDetailTable';
import {walletApi} from '@merchant/app/modules/wallet/core/services';
import {useEffect} from 'react';
import {useMutation} from '@tanstack/react-query';
import {useShopContext} from '@merchant/core/context/ShopProvider';

export interface IEstimatedBalance {
  balance: string;
}

const Wallet = () => {

  const { currentShop } = useShopContext();

  const { mutate: getEstimatedBalance, data: estimatedBalance } = useMutation(
    walletApi.useGetEstimatedBalance
  );
  const {
    mutate: useGetUserBalance,
    data: balanceAvailableList = { data: [] },
    isLoading: isLoadingBalance
  } = useMutation(walletApi.useGetBalanceAvailable);

  useEffect(() => {
    if (currentShop) {
      getEstimatedBalance({ id: currentShop.id });
      // eslint-disable-next-line react-hooks/rules-of-hooks
      useGetUserBalance({ id: currentShop.id });
    }
  }, [currentShop]);

  const estimatedBalances: IEstimatedBalance = {
    balance: estimatedBalance ? estimatedBalance.data.balance : 0,
  };
  return (
    <Box display="flex" flexDirection="column" gap={4} mb={8} mt={2}>
      <HeaderPage balance={estimatedBalances.balance} />
      <BalanceDescription />
      <BalanceDetailTable dataTable={balanceAvailableList.data} isLoading={isLoadingBalance} />
    </Box>
  );
};

export default Wallet;
