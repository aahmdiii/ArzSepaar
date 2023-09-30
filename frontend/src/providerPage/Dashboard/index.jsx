import React from 'react';
import { Box } from '@mui/material';
import Filter from './Filter';
import WidgetCards from './WidgetCards';

export default function Dashboard() {
  return (
    <Box>
      <Filter />
      <WidgetCards />
    </Box>
  );
}
