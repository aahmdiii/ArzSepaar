import React, {FC, useState} from 'react';
import {ZionDrawer, ZionSelect} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {optionDataReferral} from '@merchant/app/modules/affiliate/core/constant';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import FilledInput from '@mui/material/FilledInput';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import {useTranslation} from 'react-i18next';
import CircularProgress from '@mui/material/CircularProgress';
import {ICreateModal} from '@merchant/app/modules/affiliate/core/model';

const DrawerCreate:FC<ICreateModal> = ({ addCreateReferralLink, isOpen, setIsOpen, isLoading }) => {
  const { t } = useTranslation();
  const [fieldCreateReferral, setFieldCreateReferral] = useState({
    page: 'WEBSITE',
    name: '',
    slug: ''
  });
  return (
    <>
      <ZionDrawer drawerPosition='bottom' open={isOpen} setOpen={setIsOpen}>
        <Box display='flex' flexDirection='column' gap={2} p={3}>
          <Typography variant="xLarge">
            {t('affiliate.referralLink.modal.title')}
          </Typography>
          <Typography color="GrayText">
            {t('affiliate.referralLink.modal.descriptionFirst')}
          </Typography>
          <ZionSelect options={optionDataReferral} value={fieldCreateReferral.page} callback={(e) => setFieldCreateReferral({
            ...fieldCreateReferral,
            page: e as string
          })} />
          <TextField label={t('affiliate.referralLink.modal.labelInput')} variant="filled" onChange={(e) => setFieldCreateReferral({
            ...fieldCreateReferral,
            name: e.target.value
          })} />
          <Typography color="GrayText">
            {t('affiliate.referralLink.modal.descriptionSecond')}
          </Typography>
          <FormControl fullWidth variant="filled">
            <InputLabel htmlFor="filled-adornment-amount">{t('affiliate.referralLink.title')}</InputLabel>
            <FilledInput
              startAdornment={
                (
                  <InputAdornment position="start">
                    {`${import.meta.env.VITE_AUTH}ref/`}
                  </InputAdornment>
                )
              }
              onChange={(event) => setFieldCreateReferral({
                ...fieldCreateReferral,
                slug: event.target.value
              })}
            />
          </FormControl>
          <Box display="flex" gap={3}>
            <Button variant="contained" onClick={() => addCreateReferralLink(fieldCreateReferral)}>
              {isLoading ? (
                <CircularProgress size={25} color="secondary"/>
              ) : (
                <>
                  {t('affiliate.referralLink.modal.createLink')}
                </>
              )}
            </Button>
            <Button variant="outlined" color='error' onClick={() => setIsOpen(false)}>
              {t('global.cancel')}
            </Button>
          </Box>
        </Box>
      </ZionDrawer>
    </>
  )
}

export default DrawerCreate;
