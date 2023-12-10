import {ZionModal} from '@new-zion/theme-ui';
import React, {FC, ReactNode, useCallback, useState} from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import {ZionColor} from '@mui/material/styles/createPalette';
import {InputLabelEmail} from '@merchant/app/modules/account/core/style';
import {FilledInputCallBack} from '@merchant/app/modules/settings/pages/general/core/style';
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import {ModalDonation} from '@merchant/app/modules/invoice/core/style';
import {FormControlLabelPaymentTab} from '@merchant/app/modules/settings/pages/payments/core/style';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import {toast} from 'react-toastify';
import DonationLink from '@merchant/app/modules/invoice/pages/donation/components/DonationLink';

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

  return (
    <ZionModal
      setIsOpen={setIsOpenModal}
      isOpen={isOpenModal}
      title={titleModal}
      description={descriptionModal}
      minWidth="700px"
    >
      <ModalDonation>
        <Typography variant="largeBold">Link address</Typography>
        <Typography
          variant="smallMedium"
          color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
          sx={{ marginTop: '10px' }}
        >
          Choose the address for your donation link
        </Typography>
        <FormControl fullWidth variant="filled" sx={{ mt: 2 }}>
          <InputLabelEmail variant="filled" shrink={true}>
            Donation Link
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
          <Typography variant="largeBold">Shown fields for a user</Typography>
          <Typography
            variant="smallMedium"
            color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
            sx={{ marginTop: '10px' }}
          >
            Here you can create your donation link so users can send you money
          </Typography>
          {children}
        </Box>
        {isEditMode && <DonationLink slug={slugValue} />}
        <Box display="flex" alignItems="center">
          <Button variant="contained" size="large" onClick={submitCallBack}>
            {isEditMode ? 'Save' : 'Create Link'}
          </Button>
          <Button sx={{ ml: 2 }} onClick={cancelCallback}>
            <Typography color="error" onClick={() => setIsOpenModal(false)}>
              Cancel
            </Typography>
          </Button>
        </Box>
      </ModalDonation>
    </ZionModal>
  );
};

export default DonationModal;
