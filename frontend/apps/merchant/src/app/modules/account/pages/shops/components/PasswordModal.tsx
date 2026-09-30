import React, { FC, useState } from 'react';
import { ArzSepaarModal } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import FormControl from '@mui/material/FormControl';
import InputBase from '@mui/material/InputBase';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import SvgIcon from '@mui/material/SvgIcon';
import VisibilityOff from '@new-arzsepaar/assets/svg/eye-black.svg';
import Visibility from '@new-arzsepaar/assets/svg/eye-slash.svg';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';

export interface IPassModal {
  isOpen: boolean;
  setIsOpen: (event: boolean) => void;
  activeShop: (password: string) => void;
}

const PasswordModal: FC<IPassModal> = ({ setIsOpen, isOpen, activeShop }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('');
  const { t } = useTranslation();
  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
  };
  return (
    <ArzSepaarModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth="330px">
      <Box>
        <Box mb={1}>
          <Typography variant="xLarge">{t('Your password')}</Typography>
        </Box>
        <Box mb={2}>
          <Typography color="GrayText">
            {t('Please enter your password')}
          </Typography>
        </Box>
        <Box>
          <FormControl sx={{ mt: 1, width: '100%' }}>
            <InputBase
              sx={{ padding: 1, borderRadius: 1, backgroundColor: '#f3f4f6' }}
              type={showPassword ? 'text' : 'password'}
              placeholder={t('global.yourCurrentPassword')}
              onChange={(event) => setPassword(event.target.value)}
              endAdornment={
                <InputAdornment position="end">
                  <IconButton
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                  >
                    {showPassword ? (
                      <SvgIcon sx={{ width: '20px' }}>
                        <VisibilityOff />
                      </SvgIcon>
                    ) : (
                      <SvgIcon sx={{ width: '20px' }}>
                        <Visibility />
                      </SvgIcon>
                    )}
                  </IconButton>
                </InputAdornment>
              }
            />
          </FormControl>
        </Box>
        <Button variant="contained" onClick={() => activeShop(password)}>
          {t('submit')}
        </Button>
      </Box>
    </ArzSepaarModal>
  );
};

export default PasswordModal;
