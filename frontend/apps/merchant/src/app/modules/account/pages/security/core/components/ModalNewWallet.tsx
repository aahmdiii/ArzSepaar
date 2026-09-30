import { ArzSepaarModal, ArzSepaarSelect } from '@new-arzsepaar/theme-ui';
import React, { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { IOptionSelect } from '@merchant/app/modules/settings/core/model';
import {useTranslation} from 'react-i18next';
import CircularProgress from '@mui/material/CircularProgress';

export interface IModalNewWallet {
  isOpen: boolean;
  setIsOpen: (event: boolean) => void;
  selectCallBack: (event: string) => void;
  currencyValue: string;
  submitAction: () => void;
  setAddress: (event: string) => void;
  currencyList: IOptionSelect[];
  createWalletLoading: boolean
}

const ModalNewWallet: FC<IModalNewWallet> = ({
  isOpen,
  setIsOpen,
  selectCallBack,
  currencyValue,
  submitAction,
  setAddress,
  currencyList,
  createWalletLoading
}) => {
  const {t} = useTranslation();
  return (
    <ArzSepaarModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth="500px">
      <Box>
        <Typography variant="xLarge">{t('account.security.addNewWallet')}</Typography>
        <Box my={2}>
          <ArzSepaarSelect
            options={currencyList}
            value={currencyValue}
            callback={(event) => selectCallBack(event as string)}
          />
        </Box>
        <TextField
          placeholder={t('account.security.pleaseEnterAddress')}
          onChange={(event) => setAddress(event.target.value)}
        />
      </Box>
      <Button variant="contained" onClick={submitAction}>
        {
          createWalletLoading ? (
            <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
          ) : (
            t('global.submit')
          )
        }
      </Button>
    </ArzSepaarModal>
  );
};

export default ModalNewWallet;
