import React, { FC } from 'react';
import { ZionModal } from '@new-zion/theme-ui';
import { IReferralModal } from '@merchant/app/modules/affiliate/pages/referral-link/core/model';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

const ActionModal: FC<IReferralModal> = ({ setIsOpen, isOpen }) => {
  return (
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen}>
      <Typography>{0}</Typography>
      <Box>
        <Typography>qwerty</Typography>
      </Box>
    </ZionModal>
  );
};

export default ActionModal;
