import {ArzSepaarModal} from '@new-arzsepaar/theme-ui';
import React, {FC, ReactNode} from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import {InputLabelEmail} from '@merchant/app/modules/account/core/style';
import {FilledInputCallBack} from '@merchant/app/modules/settings/pages/general/core/style';
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import {ModalDonation} from '@merchant/app/modules/payment-tools/core/style';
import DonationLink from '@merchant/app/modules/payment-tools/pages/donation/components/DonationLink';
import {useTranslation} from 'react-i18next';
import CircularProgress from '@mui/material/CircularProgress';

export interface IDonationModal {
  isOpenModal: boolean;
  setIsOpenModal: (event: boolean) => void;
  titleModal: string;
  descriptionModal: string;
  setSlug: (event: string) => void;
  children: ReactNode;
  cancelCallback: () => void;
  submitCallBack: () => void;
  isEditMode: boolean;
  slugValue: string;
  createLoading: boolean;
  updateLoading: boolean
}

const DonationModal: FC<IDonationModal> = ({
  setIsOpenModal,
  isOpenModal,
  titleModal,
  descriptionModal,
  setSlug,
  children,
  cancelCallback,
  submitCallBack,
  slugValue,
  isEditMode,
  createLoading,
  updateLoading
}) => {
  const {t} = useTranslation();
  return (
    <ArzSepaarModal
      setIsOpen={setIsOpenModal}
      isOpen={isOpenModal}
      title={titleModal}
      description={descriptionModal}
      minWidth="600px"
      maxWidth="600px"
    >
      <ModalDonation>
        <Typography variant="largeBold" marginTop="20px">
          {t('donation.linkAddress')}
        </Typography>
        <Typography
          variant="smallMedium"
          color={(theme) => (theme.palette.primary as ArzSepaarColor)['contrastText']}
          sx={{marginTop: '7px', opacity: '0.6'}}
        >
          {t('donation.chooseTheAddress')}
        </Typography>
        <FormControl fullWidth variant="filled" sx={{mt: 1.5}}>
          <InputLabelEmail variant="filled" shrink={true}>
            <Typography variant="xxxSmallSemiBold">
              {t('donation.donationLink')}
            </Typography>
          </InputLabelEmail>
          <FilledInputCallBack
            disableUnderline={true}
            value={slugValue}
            onChange={(event) => setSlug(event.target.value)}
            startAdornment={
              <InputAdornment position="start">
                <Typography variant="smallSemiBold" color={(theme) =>
                  (theme.palette.secondary as ArzSepaarColor)['A200']
                }>
                  {`${import.meta.env.VITE_CHECKOUT.substr(0, 20)}...donation/`}
                </Typography>
              </InputAdornment>
            }
          />
        </FormControl>
        <Box mt={2.5} display="flex" flexDirection="column">
          <Typography variant="largeBold">{t('donation.shownFields')}</Typography>
          <Typography
            variant="smallMedium"
            color={(theme) => (theme.palette.primary as ArzSepaarColor)['contrastText']}
            sx={{marginTop: '5px', opacity: '0.6'}}
          >
            {t('donation.HereYouCanCreateYourDonation')}
          </Typography>
          {children}
        </Box>
        {isEditMode && <DonationLink slug={slugValue}/>}
        <Box display="flex" alignItems="center">
          <Button variant="contained" onClick={submitCallBack}>
            {createLoading || updateLoading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              isEditMode ? t('donation.save') : t('global.createLink')
            )}
          </Button>
          <Button sx={{ml: 2}} onClick={cancelCallback}>
            <Typography color="error" onClick={() => setIsOpenModal(false)}>
              {t('global.cancel')}
            </Typography>
          </Button>
        </Box>
      </ModalDonation>
    </ArzSepaarModal>
  );
};

export default DonationModal;
