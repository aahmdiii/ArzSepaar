import React, {FC} from 'react';
import {ZionDrawer, ZionModal} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputBase from '@mui/material/InputBase';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import SvgIcon from '@mui/material/SvgIcon';
import VisibilityOff from '@new-zion/assets/svg/eye-black.svg';
import Visibility from '@new-zion/assets/svg/eye-slash.svg';
import Button from '@mui/material/Button';
import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

export interface ICreateNewShop {
  isOpenModal: boolean,
  setIsOpenModal: () => void,
  createShop: (name: string, password: string) => void,
}

const CreateNewShop:FC<ICreateNewShop> = ({ setIsOpenModal, isOpenModal, createShop }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [showPassword, setShowPassword] = useState(false);
  const [ password, setPassword ] = useState('');
  const [ name, setName ] = useState('');
  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const childrenComponent = () => {
    return (
      <Box width={isMobile ? '100%' : '331px'} p={isMobile ? 3 : ''}>
        <Box mb={1}>
          <Typography variant="xLarge">{t('account.shops.addNewShop')}</Typography>
        </Box>
        <Box mb={2}>
          <Typography color="GrayText">{t('account.shops.descriptionModal')}</Typography>
        </Box>
        <Box>
          <TextField
            onChange={(event) => setName(event.target.value)}
            placeholder={t('global.shopName')}
          />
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
          </FormControl>
        </Box>
        <Button variant="contained" onClick={() => createShop(name, password)}>
          {t('account.shops.createShop')}
        </Button>
      </Box>
    )
  }

  return (
    <>
      <ZionModal setIsOpen={setIsOpenModal} isOpen={isOpenModal}>
        {childrenComponent()}
      </ZionModal>
      <ZionDrawer drawerPosition={'bottom'} open={isOpenModal} setOpen={setIsOpenModal}>
        {childrenComponent()}
      </ZionDrawer>
    </>
  )
}

export default CreateNewShop;
