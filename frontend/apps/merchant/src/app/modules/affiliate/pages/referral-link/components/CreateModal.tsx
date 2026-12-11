import React, { FC, useEffect, useState } from 'react';
import { ArzSepaarModal, ArzSepaarSelect } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import FilledInput from '@mui/material/FilledInput';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';
import { optionDataReferral } from '@merchant/app/modules/affiliate/core/constant';
import CircularProgress from '@mui/material/CircularProgress';
import { ICreateModal } from '@merchant/app/modules/affiliate/core/model';

const CreateModal: FC<ICreateModal> = ({
  setIsOpen,
  isOpen,
  addCreateReferralLink,
  isLoading,
}) => {
  const { t } = useTranslation();
  const [fieldCreateReferral, setFieldCreateReferral] = useState({
    page: 'WEBSITE',
    name: '',
    slug: '',
  });

  return (
    <ArzSepaarModal setIsOpen={setIsOpen} isOpen={isOpen} maxWidth="500px">
      <Box display="flex" flexDirection="column" gap={2}>
        <Typography variant="xLarge">
          {t('affiliate.referralLink.modal.title')}
        </Typography>
        <Typography color="GrayText">
          {t('affiliate.referralLink.modal.descriptionFirst')}
        </Typography>
        <ArzSepaarSelect
          options={optionDataReferral}
          value={fieldCreateReferral.page}
          callback={(e) =>
            setFieldCreateReferral({
              ...fieldCreateReferral,
              page: e as string,
            })
          }
        />
        <TextField
          label={t('affiliate.referralLink.modal.labelInput')}
          variant="filled"
          onChange={(e) =>
            setFieldCreateReferral({
              ...fieldCreateReferral,
              name: e.target.value,
            })
          }
        />
        <Typography color="GrayText">
          {t('affiliate.referralLink.modal.descriptionSecond')}
        </Typography>
        <FormControl fullWidth variant="filled">
          <InputLabel htmlFor="filled-adornment-amount">
            {t('affiliate.referralLink.referralLink')}
          </InputLabel>
          <FilledInput
            startAdornment={
              <InputAdornment position="start">
                {`${import.meta.env.VITE_AUTH}ref/`}
              </InputAdornment>
            }
            onChange={(event) =>
              setFieldCreateReferral({
                ...fieldCreateReferral,
                slug: event.target.value,
              })
            }
          />
        </FormControl>
        <Box display="flex" gap={3}>
          <Button
            variant="contained"
            disabled={isLoading}
            onClick={() => addCreateReferralLink(fieldCreateReferral)}
          >
            {isLoading ? (
              <CircularProgress size={25} color="secondary" />
            ) : (
              <>{t('global.createLink')}</>
            )}
          </Button>
          <Button variant="text" color="error" onClick={() => setIsOpen(false)}>
            {t('global.cancel')}
          </Button>
        </Box>
      </Box>
    </ArzSepaarModal>
  );
};

export default CreateModal;
