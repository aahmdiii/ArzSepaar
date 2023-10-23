import React, {FC} from 'react';
import {ZionModal, ZionSelect} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import FilledInput from '@mui/material/FilledInput';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import {optionData} from '../core/constant';
import {IReferralModal} from '@merchant/src/app/modules/affiliate/pages/referral-link/core/model';
import {useTranslation} from 'react-i18next';

export interface ICreateModal extends IReferralModal {
  selectBoxVal: string,
  setSelectBox: (value: string) => void
}

const CreateModal:FC<ICreateModal> = ({ setIsOpen, isOpen, selectBoxVal, setSelectBox }) => {
  const { t } = useTranslation();
  return (
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen} maxWidth='500px'>
      <Box display='flex' flexDirection='column' gap={2}>
        <Typography variant="xLarge">
          {t('affiliate.referralLink.modal.title')}
        </Typography>
        <Typography color="GrayText">
          {t('affiliate.referralLink.modal.descriptionFirst')}
        </Typography>
        <ZionSelect options={optionData} value={selectBoxVal} callback={(e) => setSelectBox(e)} />
        <TextField label={t('affiliate.referralLink.modal.labelInput')} variant="filled" />
        <Typography color="GrayText">
          {t('affiliate.referralLink.modal.descriptionSecond')}
        </Typography>
        <FormControl fullWidth variant="filled">
          <InputLabel htmlFor="filled-adornment-amount">{t('affiliate.referralLink.title')}</InputLabel>
          <FilledInput
            startAdornment={
              (
                <InputAdornment position="start">
                  https://auth.zion.ae.../ref/
                </InputAdornment>
              )
            }
          />
        </FormControl>
        <Box display="flex" gap={3}>
          <Button variant="contained">
            {t('affiliate.referralLink.modal.createLink')}
          </Button>
          <Button variant="outlined" color='error' onClick={() => setIsOpen(false)}>
            {t('global.cancel')}
          </Button>
        </Box>
      </Box>
    </ZionModal>
  )
}

export default CreateModal;
