import { ZionBaseCard } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import TablePayoutWallets from '@merchant/app/modules/account/pages/security/core/components/TablePayoutWallets';
import { FC } from 'react';
import { IShopWallets } from '@merchant/app/modules/account/pages/security/core/model';

export interface IPayoutWallets {
  callBackOpenModalNewWallet: () => void;
  payoutWalletsList: IShopWallets[];
  count: number;
  isLoading: boolean;
  deleteAction: (id: string) => void;
}

const PayoutWallets: FC<IPayoutWallets> = ({
  callBackOpenModalNewWallet,
  payoutWalletsList,
  count,
  isLoading,
  deleteAction,
}) => {
  return (
    <Box mb={2}>
      <ZionBaseCard
        title="Withdraw wallets"
        description="You can add wallets your payments will be sent to"
        labelButton="Add new wallet"
        isLine={true}
        callBack={callBackOpenModalNewWallet}
        opacity="0.6"
      >
        <TablePayoutWallets
          payoutWalletsList={payoutWalletsList}
          count={count}
          isLoading={isLoading}
          deleteAction={(id) => deleteAction(id)}
        />
      </ZionBaseCard>
    </Box>
  );
};

export default PayoutWallets;
