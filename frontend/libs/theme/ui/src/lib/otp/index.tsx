import {ZionModal} from '@new-zion/theme-ui';
import {FC, useState} from 'react';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import {useTranslation} from 'react-i18next';

export interface ISendOtp {
  sendOtp: (event: string) => void,
  isOpenModalOtp: boolean,
  setIsOpenModalOtp: (event: boolean) => void
}

const OTP:FC<ISendOtp> = ({ sendOtp, isOpenModalOtp, setIsOpenModalOtp }) => {
  const {t} = useTranslation();
  const [ otpCode, setOtpCode ] = useState('');
  return (
    <ZionModal isOpen={isOpenModalOtp} setIsOpen={setIsOpenModalOtp} minWidth="400px">
      <TextField
        placeholder={t('global.pleaseEnterOTP')}
        sx={{ mt: 2 }}
        onChange={(event) => setOtpCode(event.target.value)}
      />
      <Button variant="contained" onClick={() => sendOtp(otpCode)}>
        {t('global.submit')}
      </Button>
      <Button variant="outlined" color="error" onClick={() => setIsOpenModalOtp(false)} sx={{ ml:2 }}>
        {t('global.cancel')}
      </Button>
    </ZionModal>
  )
}

export default OTP;
