import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { FC } from 'react';

type Props = {
  orderId: string;
  description: string;
};
const OrderInfo: FC<Props> = ({ orderId, description }) => {
  return (
    <Stack padding={{ xs: '20px 0', lg: '0 0 20px' }} gap={'17px'}>
      <Box display={'flex'} alignItems={'center'} gap={'8px'}>
        <Typography variant={'smallMediumBold'} color={'primary.contrastText'}>
          Order number:
        </Typography>
        <Typography variant={'smallMedium'} color={'primary.contrastText'}>
          {orderId || ''}
        </Typography>
      </Box>
      <Box display={'flex'} alignItems={'center'} gap={'8px'}>
        <Typography variant={'smallMediumBold'} color={'primary.contrastText'}>
          Order description:
        </Typography>
        <Typography variant={'smallMedium'} color={'primary.contrastText'}>
          {description || ''}
        </Typography>
      </Box>
    </Stack>
  );
};

export default OrderInfo;
