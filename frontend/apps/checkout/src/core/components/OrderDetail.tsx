import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { InvoiceOrderButton } from '@checkout/app/styled';
import React, {FC, useContext} from 'react';
import Divider from '@mui/material/Divider';
import {LoadingContext} from '@checkout/core/context/Loading';
import Skeleton from '@mui/material/Skeleton';
import {Separator} from '@new-zion/theme-ui';
import { changeCoinCode } from '@new-zion/helper';

type Props = {
  shopName: string;
  amount: number;
  amount_value?: number;
  currency?:string;
  coin_code?: string
};
const OrderDetail: FC<Props> = ({ shopName, amount, amount_value, currency, coin_code }) => {
  const {loading} = useContext(LoadingContext);
  return (
    <>
      <Stack gap={1} padding={'20px'}>
        <Typography variant="xLarge">Payment Details</Typography>
        <Box display={'flex'} alignItems={'center'}>
          <Box
            display={'flex'}
            alignItems={'center'}
            marginRight={'20px'}
            gap={'2px'}
          >
            <Typography
              variant={'xxSmallMedium'}
              color={'primary.contrastText'}
              sx={{ fontWeight: 400, opacity: 0.68 }}
            >
              Shop:
            </Typography>
            <Typography variant={'xxSmallSemiBold'} sx={{ opacity: 0.68 }}>
              {shopName}
            </Typography>
            <Typography variant={'xxSmallSemiBold'} sx={{ opacity: 0.68 }}>
              &nbsp;
              &nbsp;
              ~ {amount_value} $
            </Typography>
          </Box>
          {/* <Box display={'flex'} alignItems={'center'} gap={'2px'}>*/}
          {/*  <Typography*/}
          {/*    variant={'xxSmallMedium'}*/}
          {/*    color={'primary.contrastText'}*/}
          {/*    sx={{ fontWeight: 400, opacity: 0.68 }}*/}
          {/*  >*/}
          {/*    Order number:*/}
          {/*  </Typography>*/}
          {/*  <Typography variant={'xxSmallSemiBold'} sx={{ opacity: 0.68 }}>*/}
          {/*    7390331*/}
          {/*  </Typography>*/}
          {/* </Box>*/}
        </Box>
        {loading ?
          <Skeleton width={'400px'} height={'60px'} />
          :
          <InvoiceOrderButton>
            <Box
              display={'flex'}
              alignItems={'center'}
              gap={'30px'}
            >
              <Typography
                variant={'xxSmallMedium'}
                color={'secondary.300'}
                sx={{ opacity: 0.77 }}
              >
                Order amount
              </Typography>
              <Box display={'flex'} gap={'5px'} flexWrap="wrap">
                <Typography variant={'xLarge'} color={'secondary.main'}>
                  {Separator(amount)}
                </Typography>
                <Typography
                  variant={'xLargeMedium'}
                  color={'secondary.300'}
                  sx={{ fontWeight: 400 }}
                >
                  {currency}
                  {coin_code && ` (${changeCoinCode(coin_code)})`}
                </Typography>
              </Box>
            </Box>
          </InvoiceOrderButton>
        }
      </Stack>
      <Divider />
    </>
  );
};

export default OrderDetail;
