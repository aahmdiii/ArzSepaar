import {ArzSepaarModal} from '@new-arzsepaar/theme-ui';
import React, {FC} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import {useTranslation} from 'react-i18next';
import CircularProgress from '@mui/material/CircularProgress';

export interface IModalCreateIP {
  isOpen:boolean,
  setIsOpen: (event:boolean) => void,
  submitAction: () => void,
  setAddress: (event: string) => void,
  createIpLoading: boolean
}

const ModalNewWallet:FC<IModalCreateIP> = ({ isOpen, setIsOpen, submitAction, setAddress, createIpLoading }) => {
  const {t} = useTranslation();
  return (
    <ArzSepaarModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth="500px">
      <Box mb={1}>
        <Typography variant="xLarge">
          {t('account.security.addNewIP')}
        </Typography>
      </Box>
      <TextField placeholder={t('account.security.pleaseEnterAddress')} onChange={(event) => setAddress(event.target.value)} />
      <Button variant="contained" onClick={submitAction}>
        {
          createIpLoading ? (
            <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
          ) : (
            t('global.submit')
          )
        }
      </Button>
    </ArzSepaarModal>
  )
}

export default ModalNewWallet;
