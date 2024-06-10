import Typography from '@mui/material/Typography';
import { Warning } from '@checkout/app/modules/payment/core/styled';
import React, { FC } from 'react';

type Props = {
  amount: number;
  currency: string;
  network_token_standard: string
};
const WarningAlert: FC<Props> = ({ amount, currency, network_token_standard }) => {
  return (
    <Warning>
      <Typography variant={'largeBold'} color={'tertiary.600'}>
        Important!
      </Typography>
      <Typography
        variant={'xxSmallMedium'}
        color={'primary.contrastText'}
        lineHeight={'20px'}
        component={'p'}
      >
        This wallet address is for one transaction only. For the next payment,
        you will need to request a new invoice. Send exactly <span>{amount} {currency} {network_token_standard ? ` (${network_token_standard})` : ''} </span>
         to the address. Check that the wallet address is correct before
        sending the transaction.
      </Typography>
    </Warning>
  );
};

export default WarningAlert;
