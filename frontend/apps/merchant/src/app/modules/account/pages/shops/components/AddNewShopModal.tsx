import React, { FC } from 'react';
import { ZionModal } from '@new-zion/theme-ui';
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
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface IAddNewShopModal {
  isOpen: boolean;
  setIsOpen: () => void;
  createShop: (name: string) => void;
  editModal: (name: string, password: string) => void;
  isEditModal: boolean;
}

const AddNewShopModal: FC<IAddNewShopModal> = ({
  setIsOpen,
  isOpen,
  createShop,
  isEditModal,
  editModal,
}) => {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
  };

  return (
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen}>
      <Box>
        <Box mb={1}>
          <Typography variant="xLarge">
            {isEditModal
              ? t('account.shops.editNewShop')
              : t('account.shops.addNewShop')}
          </Typography>
        </Box>
        <Box mb={2}>
          <Typography color="GrayText">
            {isEditModal
              ? t('')
              : t('account.shops.descriptionModal')}
          </Typography>
        </Box>
        <Box>
          <TextField
            onChange={(event) => setName(event.target.value)}
            placeholder={t('global.shopName')}
          />
          {isEditModal && (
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
          )}
        </Box>
        <Button
          variant="contained"
          onClick={() =>
            isEditModal ? editModal(name, password) : createShop(name)
          }
        >
          {isEditModal ? t('account.shops.submitEdit') : t('account.shops.createShop')}
        </Button>
      </Box>
    </ZionModal>
  );
};

export default AddNewShopModal;
