import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import TablePayoutWallets from '@merchant/app/modules/account/pages/security/core/components/TablePayoutWallets';
import {FC} from 'react';
import {IShopWallets} from '@merchant/app/modules/account/pages/security/core/model';

export interface IPayoutWallets {
  callBackOpenModalNewWallet: () => void,
  payoutWalletsList: IShopWallets[],
  count: number,
  isLoading: boolean
}

const PayoutWallets:FC<IPayoutWallets> = ({ callBackOpenModalNewWallet, payoutWalletsList, count, isLoading }) => {
  return (
    <Box mb={2}>
      <ZionBaseCard
        title="Payout Wallets"
        description="You can add wallets your payments will be sent to"
        labelButton="Add New wallet"
        isLine={true}
        callBack={callBackOpenModalNewWallet}
      >
        <TablePayoutWallets payoutWalletsList={payoutWalletsList} count={count} isLoading={isLoading} />
      </ZionBaseCard>
    </Box>
  )
}

export default PayoutWallets;
