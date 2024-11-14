import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ArrowTopIcon from '@new-zion/assets/svg/arrow-top.svg';
import {
  Question,
  QuestionIcon,
} from '@checkout/app/modules/payment/core/styled';
import { FC, useState } from 'react';
type Props = {
  coin_label: string;
};
const FAQ: FC<Props> = ({ coin_label }) => {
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
        After sending <span translate="no">{coin_label}</span>, you should wait
        for 30 confirmations of the blockchain. On average, one confirmation
        takes 10-60 minutes. As soon as the confirmation is received, amount
        will be sent to you account within 1 - 3 hours.
      </Typography>
    </Question>
  );
};

export default FAQ;
