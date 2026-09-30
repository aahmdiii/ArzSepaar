import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import TablePayoutWallets from '@merchant/app/modules/account/pages/security/core/components/TablePayoutWallets';
import { FC } from 'react';
import { IShopWallets } from '@merchant/app/modules/account/pages/security/core/model';
import {useTranslation} from 'react-i18next';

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
  const {t} = useTranslation();
  return (
    <Box mb={2}>
      <ArzSepaarBaseCard
        title={t('account.security.withdrawWallets')}
        description={t('account.security.youCanAddWallets')}
        labelButton={t('account.security.addNewWallet')}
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
      </ArzSepaarBaseCard>
    </Box>
  );
};

export default PayoutWallets;
