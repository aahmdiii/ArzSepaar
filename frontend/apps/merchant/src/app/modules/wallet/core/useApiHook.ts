import {useShopContext} from '@merchant/core/context/ShopProvider';
import {useMutation} from '@tanstack/react-query';
import {walletApi} from '@merchant/app/modules/wallet/core/services';
import {useEffect} from 'react';

const useApiHook = () => {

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
      useGetUserBalance({ id: currentShop.id });
    }
  }, [currentShop]);

  const estimatedBalances:{balance:string} = {
    balance: estimatedBalance ? estimatedBalance.data.balance : 0,
  };
  return {estimatedBalances, balanceAvailableList, isLoadingBalance}
}

export default useApiHook;
