import React, { FC, useState } from 'react';
import { ArzSepaarModal } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

export interface ICreateNewShop {
  isOpenModal: boolean,
  setIsOpenModal: () => void,
  createShop: (name: string) => void,
}

const CreateNewShop:FC<ICreateNewShop> = ({ setIsOpenModal, isOpenModal, createShop }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [ name, setName ] = useState('');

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
        </Box>
        <Button variant="contained" onClick={() => createShop(name)}>
          {t('account.shops.createShop')}
        </Button>
      </Box>
    )
  }

  return (
    <>
      <ArzSepaarModal setIsOpen={setIsOpenModal} isOpen={isOpenModal}>
        {childrenComponent()}
      </ArzSepaarModal>
    </>
  )
}

export default CreateNewShop;
