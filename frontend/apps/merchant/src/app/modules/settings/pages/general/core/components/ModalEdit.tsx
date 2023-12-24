import React, {FC, useState} from 'react';
import {ZionModal} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import InputBase from '@mui/material/InputBase';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import SvgIcon from '@mui/material/SvgIcon';
import VisibilityOff from '@new-zion/assets/svg/eye-black.svg';
import Visibility from '@new-zion/assets/svg/eye-slash.svg';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import {useTranslation} from 'react-i18next';

export interface IModalEditName {
  isOpenModalEdit: boolean,
  setIsOpenModalEdit: (event: boolean) => void,
  title: string,
  description?: string,
  setPassword: (event: string) => void,
  setShopName: (event: string) => void
  callbackSubmit: () => void,
  placeholder: string,
  isProcessActive: boolean
}

const ModalEdit:FC<IModalEditName> = ({
  isOpenModalEdit,
  setIsOpenModalEdit,
  title,
  description,
  setPassword,
  setShopName,
  callbackSubmit,
  placeholder,
  isProcessActive
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const {t} = useTranslation();
  return (
    <ZionModal
      setIsOpen={setIsOpenModalEdit}
      isOpen={isOpenModalEdit}
      title={title}
      description={description}
      minWidth="400px"
    >
      <Box display="flex" flexDirection="column" gap={1} mt={2}>
        <TextField placeholder={placeholder} onChange={(event) => setShopName(event.target.value)} />
        <InputBase
          sx={{ padding: 1, borderRadius: 1, backgroundColor: '#f3f4f6' }}
          type={showPassword ? 'text' : 'password'}
          placeholder={t('global.yourCurrentPassword')}
          onChange={(event) => setPassword(event.target.value)}
          endAdornment={
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowPassword((show) => !show)}
                onMouseDown={(event) => event.preventDefault()}
              >
                {showPassword ? (
                  <SvgIcon sx={{width: '20px' }}>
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
        <Box>
          <Button variant="contained" onClick={callbackSubmit} disabled={isProcessActive}>
            {isProcessActive &&
              <CircularProgress size={20} color="secondary" sx={{ mr:1 }} />
            }
            {t('global.submit')}
          </Button>
        </Box>
      </Box>
    </ZionModal>
  )
}

export default ModalEdit;
