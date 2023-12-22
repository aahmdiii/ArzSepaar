import {ZionModal} from '@new-zion/theme-ui';
import {FC} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import {useTranslation} from 'react-i18next';

export interface IModalCreateIP {
  isOpen:boolean,
  setIsOpen: (event:boolean) => void,
  submitAction: () => void,
  setAddress: (event: string) => void,
}

const ModalNewWallet:FC<IModalCreateIP> = ({ isOpen, setIsOpen, submitAction, setAddress }) => {
  const {t} = useTranslation();
  return (
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth="500px">
      <Box mb={1}>
        <Typography variant="xLarge">
          {t('account.security.addNewIP')}
        </Typography>
      </Box>
      <TextField placeholder={t('account.security.pleaseEnterAddress')} onChange={(event) => setAddress(event.target.value)} />
      <Button variant="contained" onClick={submitAction}>
        {t('global.submit')}
      </Button>
    </ZionModal>
  )
}

export default ModalNewWallet;
