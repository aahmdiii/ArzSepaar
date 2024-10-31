import Stack from '@mui/material/Stack';
import { AddressWallet } from '@checkout/app/modules/payment/core/styled';
import Typography from '@mui/material/Typography';
import React, { FC, useRef } from 'react';
import Button from '@mui/material/Button';
import CopyIcon from '@new-zion/assets/svg/copy.svg';
import Box from '@mui/material/Box';
import { toast } from 'react-toastify';
import { changeCoinCode } from '@new-zion/helper';

type Props = {
  amount: number;
  amount_value: number;
  // coin: string;
  // network: string;
  address: string;
  coin_code: string;
  network_token_standard: string
};
const SectionTwo: FC<Props> = ({ amount, amount_value, coin_code, address, network_token_standard }) => {
  const textRef = useRef<HTMLParagraphElement>(null);
  // -------------------- methods -------------------------------
  const handleCopyText = async () => {
    if (textRef.current) {
      try {
        await navigator.clipboard.writeText(textRef.current.innerText);
        toast.success('Text copied to clipboard');
      } catch (err) {
        toast.error('Error in copying text: ' + err);
      }
    }
  };
  return (
    <Stack mb={'20px'}>
      <Stack mb={'16px'}>
        <Typography
          variant={'xxSmallMedium'}
          color={'primary.contrastText'}
          mb={'5px'}
          sx={{ fontWeight: 400, opacity: 0.68 }}
        >
          Amount to transfer
        </Typography>
        <Typography variant={'mediumSemiBold'} color={'tertiary.700'}>
          {/* {`${amount} ${coin} (${network})`}*/}
          <span translate='no'>
            {`${amount} ${changeCoinCode(coin_code)}`}
            {network_token_standard ? ` (${network_token_standard})` : ''}
          </span>
        </Typography>
        <Typography
          variant={'xxSmallMedium'}
          color={'primary.contrastText'}
          mb={'5px'}
          sx={{ fontWeight: 400, opacity: 0.68 }}
        >
          ~ {amount_value} $
        </Typography>
      </Stack>
      <Stack>
        <Typography
          variant={'xxSmallMedium'}
          color={'primary.contrastText'}
          mb={'5px'}
          sx={{ fontWeight: 400, opacity: 0.68 }}
        >
          Address for this transaction
        </Typography>
        <AddressWallet
          variant={'mediumSemiBold'}
          color={'tertiary.700'}
          ref={textRef}
        >
          <span translate='no'>{address}</span>
        </AddressWallet>

        <Box width={'190px'}>
          <Button
            variant={'contained'}
            startIcon={<CopyIcon />}
            onClick={handleCopyText}
          >
            <Typography
              variant={'small'}
              color={'secondary.main'}
              sx={{ padding: '1px' }}
            >
              Copy address
            </Typography>
          </Button>
        </Box>
      </Stack>
    </Stack>
  );
};
export default SectionTwo;
