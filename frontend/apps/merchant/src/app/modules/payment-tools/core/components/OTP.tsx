import {ArzSepaarModal} from '@new-arzsepaar/theme-ui';
import {FC, useState} from 'react';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';

export interface ISendOtp {
  sendOtp: (event: string) => void,
  isOpenModalOtp: boolean,
  setIsOpenModalOtp: (event: boolean) => void
}

const OTP:FC<ISendOtp> = ({ sendOtp, isOpenModalOtp, setIsOpenModalOtp }) => {
  const [ otpCode, setOtpCode ] = useState('');
  return (
    <ArzSepaarModal isOpen={isOpenModalOtp} setIsOpen={setIsOpenModalOtp} minWidth="400px">
      <TextField
        placeholder="Enter one time password from authenticator app"
        sx={{ mt: 2 }}
        onChange={(event) => setOtpCode(event.target.value)}
      />
      <Button variant="contained" onClick={() => sendOtp(otpCode)}>
        Submit
      </Button>
      <Button variant="outlined" color="error" onClick={() => setIsOpenModalOtp(false)} sx={{ ml:2 }}>
        Cancel
      </Button>
    </ArzSepaarModal>
  )
}

export default OTP;
