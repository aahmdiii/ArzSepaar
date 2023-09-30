import React from 'react';
import {
  Box,
  Divider,
  Typography,
} from '@mui/material';
import { ContentPage } from '../../../components/Content';
import FilterItem from './FilterItem';

export default function Filter() {
  return (
    <ContentPage>
      <Box padding="20px">
        <Typography variant="xLarge" color="grayText.primary">
          Dashboard
        </Typography>
      </Box>
      <Divider />
      <Box padding="20px" display="flex" flexWrap="wrap" gap={2} sx={{ flexDirection: { xs: 'column', sm: 'row' } }}>
        <FilterItem item="This Week" />
        <FilterItem item="One month" />
        <FilterItem item="90 days" />
        <FilterItem item="All times" />
      </Box>
    </ContentPage>
  );
}
