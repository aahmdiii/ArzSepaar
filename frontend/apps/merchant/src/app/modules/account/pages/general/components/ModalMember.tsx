import { ArzSepaarModal } from '@new-arzsepaar/theme-ui';
import React, { FC } from 'react';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import { FilledInputCallBack } from '@merchant/app/modules/settings/pages/general/core/style';
import { InputLabelEmail } from '@merchant/app/modules/account/core/style';
import Typography from '@mui/material/Typography';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import Button from '@mui/material/Button';
import { IModalMember } from '@merchant/app/modules/account/core/model';
import {useTranslation} from 'react-i18next';
import CircularProgress from '@mui/material/CircularProgress';

const ModalMember: FC<IModalMember> = ({
  isOpen,
  setIsOpen,
  title,
  descriptionModal,
  submitModalTitle,
  submitModalAction,
  children,
  setEmailUpdate,
  emailValue,
  isEditMode,
  deleteUserCallback,
  createLoading
}) => {
  const {t} = useTranslation();
  return (
    <ArzSepaarModal
      setIsOpen={setIsOpen}
      isOpen={isOpen}
      title={title}
      minWidth="600px"
      description={descriptionModal}
    >
      <Box mt={2}>
        <FormControl fullWidth variant="filled">
          <InputLabelEmail variant="filled" shrink={true}>
            {t('global.email')}
          </InputLabelEmail>
          <FilledInputCallBack
            disableUnderline={true}
            placeholder=""
            value={emailValue}
            onChange={(event) => setEmailUpdate(event.target.value)}
            disabled={isEditMode}
          />
        </FormControl>
        <Box mt={1}>
          <Typography
            color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
            variant="xLarge"
          >

            {t('account.general.access')}
          </Typography>
        </Box>
        <Typography
          variant="smallMedium"
          color={(theme) =>
            (theme.palette.primary as ArzSepaarColor)['contrastText']
          }
          sx={{ opacity: '0.6' }}
        >
          {t('account.general.chooseWhatFeatures')}
        </Typography>
        <Box mt={2}>{children}</Box>
        <Box mt={2}>
          <Button onClick={submitModalAction} variant="contained" size="large">
            {
              createLoading ? (
                <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
              ) : submitModalTitle
            }
          </Button>
          {isEditMode && (
            <Button
              onClick={deleteUserCallback}
              variant="text"
              size="large"
              sx={{ ml: 2 }}
            >
              <Typography color="error">{t('account.general.deleteUser')}</Typography>
            </Button>
          )}
        </Box>
      </Box>
    </ArzSepaarModal>
  );
};

export default ModalMember;
