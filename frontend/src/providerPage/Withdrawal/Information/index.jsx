import React from 'react';
import {
  Box,
  Button,
  Divider,
  Typography,
} from '@mui/material';
import { ReactComponent as ArrowLeft } from '../../../media/svg/arrow-left.svg';

export default function Information({ setOpen }) {
  return (
    <>
      <Box display="flex" alignItems="center" marginBottom="15px">
        <Button variant="text" colorText="black">
          <ArrowLeft />
          <Typography variant="mediumSemiBold" onClick={() => setOpen(false)}>
            Back
          </Typography>
        </Button>
      </Box>
      <Divider />
    </>
  );
}
