import Box from '@mui/material/Box';
import React, {FC} from 'react';
import {Outlet} from 'react-router-dom';

const InvoiceTools:FC = () => {

  return (
    <Box display="flex" flexDirection="column" gap={4} mb={8} mt={2}>
      <Outlet />
    </Box>
  )
}

export default InvoiceTools;
