import { ZionModal } from '@new-zion/theme-ui';
import React, { FC, ReactNode } from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { ZionColor } from '@mui/material/styles/createPalette';
import { InputLabelEmail } from '@merchant/app/modules/account/core/style';
import { FilledInputCallBack } from '@merchant/app/modules/settings/pages/general/core/style';
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import { ModalDonation } from '@merchant/app/modules/invoice/core/style';
import DonationLink from '@merchant/app/modules/invoice/pages/donation/components/DonationLink';
import {useTranslation} from 'react-i18next';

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
}) => {
  const {t} = useTranslation();
  return (
    <ZionModal
      setIsOpen={setIsOpenModal}
      isOpen={isOpenModal}
      title={titleModal}
      description={descriptionModal}
      minWidth="700px"
    >
      <ModalDonation>
        <Typography variant="largeBold" marginTop="10px">
          {t('donation.linkAddress')}
        </Typography>
        <Typography
          variant="smallMedium"
          color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
          sx={{ marginTop: '10px' }}
        >
          {t('donation.chooseTheAddress')}
        </Typography>
        <FormControl fullWidth variant="filled" sx={{ mt: 2 }}>
          <InputLabelEmail variant="filled" shrink={true}>
            {t('donation.donationLink')}
          </InputLabelEmail>
          <FilledInputCallBack
            disableUnderline={true}
            value={slugValue}
            onChange={(event) => setSlug(event.target.value)}
            startAdornment={
              <InputAdornment position="start">
                {`${import.meta.env.VITE_CHECKOUT}donation/`}
              </InputAdornment>
            }
          />
        </FormControl>
        <Box mt={2} display="flex" flexDirection="column">
          <Typography variant="largeBold">{t('donation.shownFields')}</Typography>
          <Typography
            variant="smallMedium"
            color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
            sx={{ marginTop: '10px' }}
          >
            {t('donation.HereYouCanCreateYourDonation')}
          </Typography>
          {children}
        </Box>
        {isEditMode && <DonationLink slug={slugValue} />}
        <Box display="flex" alignItems="center">
          <Button variant="contained" size="large" onClick={submitCallBack}>
            {isEditMode ? t('donation.save') : t('global.createLink')}
          </Button>
          <Button sx={{ ml: 2 }} onClick={cancelCallback}>
            <Typography color="error" onClick={() => setIsOpenModal(false)}>
              {t('global.cancel')}
            </Typography>
          </Button>
        </Box>
      </ModalDonation>
    </ZionModal>
  );
};

export default DonationModal;
