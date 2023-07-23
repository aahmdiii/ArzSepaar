import React from 'react';
import {
  Box,
  Button,
  Divider,
  Typography,
  TextField,
} from '@mui/material';
import { ReactComponent as ArrowLeft } from '../../../media/svg/arrow-left.svg';
import CustomSelect from '../../../components/CustomSelect';
import { ContentPage } from '../../../components/Content/index';
import { FIXED_RATE } from '../../../configs/consts';
import CustomInput from '../../../components/CustomInput';

export default function Withdrawal({ setOpenWithdrawal }) {
  return (
    <Box>
      <Box display="flex" alignItems="center" marginBottom="15px">
        <Button variant="text" colorText="black">
          <ArrowLeft />
          <Typography variant="mediumSemiBold" onClick={() => setOpenWithdrawal(false)}>Back</Typography>
        </Button>
      </Box>
      <Divider />
      <ContentPage sx={{ mt: 3 }}>
        <Box padding="15px">
          <Box display="flex" flexDirection="column">
            <Typography variant="xLarge" color="grayText.primary">
              Withdrawal
            </Typography>
            <Typography sx={{ mt: 1 }} variant="smallMedium" color="grayText.secondary">
              Here you can withdraw your money.
              Please fill in all the field below and press Withdraw button
            </Typography>
          </Box>
          <Box sx={{ mt: 3 }}>
            <Box>
              <Typography variant="largeBold" color="grayText.primary">
                Choose cryptocurrency
              </Typography>
              <Box width="55%" marginTop="10px" marginBottom="5px">
                <CustomSelect options={FIXED_RATE} />
              </Box>
              <Typography variant="xxSmallMedium" color="grayText.secondary">
                Available: 0.13307635 ETH ≈ 245.43 $
              </Typography>
            </Box>
            <Box marginTop="20px">
              <Typography variant="largeBold" color="grayText.primary">
                Wallet address
              </Typography>
              <Box width="55%" marginTop="10px" marginBottom="5px">
                <CustomInput placeHolder="Wallet address" />
              </Box>
            </Box>
          </Box>
        </Box>
        <Divider />
        <Box padding="15px" display="flex" flexDirection="column">
          <Box>
            <Typography variant="largeBold" color="grayText.primary">
              Amount
            </Typography>
            <Box width="55%" marginTop="10px">
              <CustomInput placeHolder="Withdrawal amount" />
            </Box>
            <Typography variant="xxSmallMedium" color="grayText.secondary">
              Network fee: 0.00012338 ETH (0.24 $)
            </Typography>
          </Box>
          <Box marginTop="30px">
            <Typography variant="largeBold" color="grayText.primary">
              Note
            </Typography>
            <Box width="55%" marginTop="10px">
              <TextField
                variant="outlined"
                placeholder="Note (Optional)"
                multiline
                maxRows={4}
              />
            </Box>
          </Box>
        </Box>
        <Divider />
        <Box padding="15px" display="flex" flexDirection="column">
          <Typography variant="xxSmallMedium" color="grayText.secondary">
            After this action your balance will be replenished.
          </Typography>
          <Typography variant="xxSmallSemiBold" color="grayText.secondary" marginTop="5px">
            Network fee: 0.00012338 ETH (0.24 $)
          </Typography>
          <Typography variant="largeBold" color="grayText.primary" marginTop="20px">
            You receive
          </Typography>
          <Typography variant="xLarge" color="grayText.alpha" marginTop="5px">
            0 ETH (0.00 $)
          </Typography>
          <Box>
            <Button variant="contained" color="greenBtn">
              <Typography variant="smallMedium">
                Withdraw
              </Typography>
            </Button>
          </Box>
        </Box>
      </ContentPage>
    </Box>
  );
}
