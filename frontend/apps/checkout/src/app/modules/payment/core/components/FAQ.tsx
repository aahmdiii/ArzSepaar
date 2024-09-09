import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ArrowTopIcon from '@new-zion/assets/svg/arrow-top.svg';
import {
  Question,
  QuestionIcon,
} from '@checkout/app/modules/payment/core/styled';
import { FC, useState } from 'react';
import { changeCoinCode } from '@new-zion/helper';
type Props = {
  coin_code: string;
  network_token_standard: string
};
const FAQ:FC<Props> = ({coin_code, network_token_standard}) => {
  // ---------------------------- variables --------------------------
  const [isOpen, setIsOpen] = useState<boolean>(false);
  return (
    <Question isopen={isOpen.toString()} onClick={() => setIsOpen(!isOpen)}>
      <Box
        display={'flex'}
        alignItems={'flex-start'}
        justifyContent={'space-between'}
      >
        <Typography
          variant={'largeBold'}
          color={'tertiary.600'}
          lineHeight={'22px'}
        >
          How long will payment take?
        </Typography>
        <QuestionIcon isopen={isOpen.toString()}>
          <ArrowTopIcon />
        </QuestionIcon>
      </Box>
      <Typography>
          After sending <span translate='no'>
        {changeCoinCode(coin_code)}
        {network_token_standard ? ` (${network_token_standard})` : ''}
      </span>, you should wait for 30 confirmations of the
        blockchain. On average, one confirmation takes 10-60 minutes. As soon as
        the confirmation is received, amount will be sent to you account within
        1 - 3 hours.
      </Typography>
    </Question>
  );
};

export default FAQ;
