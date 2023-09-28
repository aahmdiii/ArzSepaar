import React from 'react';
import {
  Box,
  Card,
  Divider,
  Typography,
} from '@mui/material';

export default function WidgetCard({ children, title, image }) {
  return (
    <Card variant="outlined" sx={{ borderRadius: '12px', height: '100%' }}>
      <Box padding="20px" display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="smallMedium" color="grayText.disable">
          {title}
        </Typography>
        {
          image && (
            <img style={{ width: '20px', height: '20px' }} src={image} alt="?" />
          )
        }
      </Box>
      <Divider />
      <Box padding="1.3rem">
        {children}
      </Box>
    </Card>
  );
}
