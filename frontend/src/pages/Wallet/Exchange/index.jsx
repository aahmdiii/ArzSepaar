import React from 'react';
import {
  Box,
  Button,
  Divider,
  Typography,
}
  from '@mui/material';
import { ReactComponent as ArrowLeft } from '../../../media/svg/arrow-left.svg';
import { ContentPage } from '../../../components/Content/index';
import CustomSelect from '../../../components/CustomSelect';
import { FIXED_RATE } from '../../../configs/consts';
import CustomInput from '../../../components/CustomInput';

export default function Exchange({ setOpen }) {
  return (
    <Box>
      <Box display="flex" alignItems="center" marginBottom="15px">
        <Button variant="text" colorText="black" onClick={() => setOpen(false)}>
          <ArrowLeft />
          <Typography variant="mediumSemiBold">Back</Typography>
        </Button>
      </Box>
      <Divider />
      <ContentPage sx={{ mt: 3 }}>
        <Box padding="15px">
          <Box display="flex" flexDirection="column">
            <Typography variant="xLarge" color="grayText.primary">
              Balance exchange
            </Typography>
            <Typography sx={{ mt: 1 }} variant="smallMedium" color="grayText.secondary">
              You can sell cryptocurrencies from your shop&apos;s current balance.
              To do this specify the amount and price of cryptocurrency.
            </Typography>
          </Box>
          <Box sx={{ mt: 3 }}>
            <Box>
              <Typography variant="largeBold" color="grayText.primary">
                Choose a cryptocurrency for sale
              </Typography>
              <Box width="55%" marginTop="10px" marginBottom="5px">
                <CustomSelect value="" options={FIXED_RATE} />
              </Box>
              <Typography variant="xxSmallMedium" color="grayText.secondary">
                Available: 0.13307635 ETH ≈ 245.43 $
              </Typography>
            </Box>
            <Box marginTop="30px">
              <Typography variant="largeBold" color="grayText.primary">
                Choose a currency of purchase
              </Typography>
              <Box width="55%" marginTop="10px" marginBottom="5px">
                <CustomSelect value="" options={FIXED_RATE} />
              </Box>
            </Box>
            <Box marginTop="30px">
              <Typography variant="largeBold" color="grayText.primary">
                Sell price per 1 ETH
              </Typography>
              <Box width="55%" marginTop="10px" marginBottom="5px">
                <CustomInput placeHolder="0,00" />
              </Box>
            </Box>
            <Box marginTop="30px">
              <Typography variant="largeBold" color="grayText.primary">
                Quantity
              </Typography>
              <Box width="55%" marginTop="10px" marginBottom="5px">
                <CustomInput placeHolder="0,00" />
              </Box>
            </Box>
          </Box>
        </Box>
        <Divider />
        <Box padding="15px" marginTop="5px" display="flex" flexDirection="column">
          <Typography variant="xxSmallMedium" color="grayText.secondary">
            After this action your balance will be replenished.
          </Typography>
          <Typography variant="xxSmallSemiBold" color="grayText.secondary" marginTop="5px">
            Network fee: 0.00012338 ETH (0.24 $)
          </Typography>
          <Typography variant="largeBold" color="grayText.primary" marginTop="24px">
            You receive
          </Typography>
          <Typography variant="xLarge" color="grayText.alpha" marginTop="5px">
            0 ETH (0.00 $)
          </Typography>
          <Box>
            <Button variant="contained" color="greenBtn">
              <Typography variant="smallMedium">
                Create a request
              </Typography>
            </Button>
          </Box>
        </Box>
      </ContentPage>
    </Box>
  );
}
