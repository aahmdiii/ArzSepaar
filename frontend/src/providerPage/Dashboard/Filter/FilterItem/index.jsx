import React from 'react';
import { Button, Typography } from '@mui/material';

export default function FilterItem({ item, sx }) {
  return (
    <Button variant="outlined" color="grey" sx={{ ...sx, marginTop: '0' }}>
      <Typography variant="smallMedium" color="grayText.disable">
        {item}
      </Typography>
    </Button>
  );
}
