import React, {FC} from 'react';
import {ArzSepaarModal} from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import {useTranslation} from 'react-i18next';

export interface IModalEditName {
  isOpenModalEdit: boolean,
  setIsOpenModalEdit: (event: boolean) => void,
  title: string,
  description?: string,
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
  setShopName,
  callbackSubmit,
  placeholder,
  isProcessActive
}) => {
  const {t} = useTranslation();
  return (
    <ArzSepaarModal
      setIsOpen={setIsOpenModalEdit}
      isOpen={isOpenModalEdit}
      title={title}
      description={description}
      minWidth="400px"
    >
      <Box display="flex" flexDirection="column" gap={1} mt={2}>
        <TextField placeholder={placeholder} onChange={(event) => setShopName(event.target.value)} />
        <Box>
          <Button variant="contained" onClick={callbackSubmit} disabled={isProcessActive}>
            {isProcessActive ?
              (<CircularProgress size={20} color="secondary" sx={{ mr:1 }} />)
              : (
                t('global.submit')
              )
            }
          </Button>
        </Box>
      </Box>
    </ArzSepaarModal>
  )
}

export default ModalEdit;
