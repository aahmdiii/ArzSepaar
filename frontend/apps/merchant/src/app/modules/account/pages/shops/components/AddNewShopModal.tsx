import React, { FC } from 'react';
import { ArzSepaarModal } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import CircularProgress from '@mui/material/CircularProgress';

export interface IAddNewShopModal {
  isOpen: boolean;
  setIsOpen: () => void;
  createShop: (name: string) => void;
  editModal: (name: string) => void;
  isEditModal: boolean;
  isLoading: boolean
}

const AddNewShopModal: FC<IAddNewShopModal> = ({
  setIsOpen,
  isOpen,
  createShop,
  isEditModal,
  editModal,
  isLoading
}) => {
  const { t } = useTranslation();
  const [name, setName] = useState('');

  return (
    <ArzSepaarModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth="400px">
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
        </Box>
        <Button
          variant="contained"
          onClick={() =>
            isEditModal ? editModal(name) : createShop(name)
          }
        >
          {
            isLoading ? (
              <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
            ) : (
              isEditModal ? t('account.shops.submitEdit') : t('account.shops.createShop')
            )
          }
        </Button>
      </Box>
    </ArzSepaarModal>
  );
};

export default AddNewShopModal;
