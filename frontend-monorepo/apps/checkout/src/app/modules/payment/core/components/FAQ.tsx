import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ArrowTopIcon from '@new-zion/assets/svg/arrow-top.svg';
import {
  Question,
  QuestionIcon,
} from '@checkout/app/modules/payment/core/styled';
import { useState } from 'react';

const FAQ = () => {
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
        After sending USDT(Tron) , you should wait for 3 confirmations of the
        blockchain. On average, one confirmation takes 10-60 minutes. As soon as
        the confirmation is received, amount will be sent to you account within
        30 minutes - 3 hours.
      </Typography>
    </Question>
  );
};

export default FAQ;
