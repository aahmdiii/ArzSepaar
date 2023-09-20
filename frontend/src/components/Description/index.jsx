import React from 'react';
import { Box, Typography } from '@mui/material';

export default function Description({
  explain,
  help,
  children,
}) {
  return (
    <Box
      sx={{
        width: '100%',
        flexWrap: 'wrap',
        lineHeight: '22px',
      }}
    >
      <Typography variant="smallMedium" color="grayText.secondary">
        {explain}
        <Typography variant="smallSemiBold" color="success.light">
          &nbsp;
          {help}
        </Typography>
      </Typography>
      {children}
    </Box>
  );
}
