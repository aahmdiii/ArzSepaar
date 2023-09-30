import React from 'react';
import { Grid } from '@mui/material';
import PanelContentWidget from '../../../components/PanelContentWidget';

export default function WidgetCards() {
  return (
    <Grid container display="flex" justifyContent="space-between">
      <Grid xs={12} sm={5.9} sx={{ marginTop: { xs: '10px', sm: '15px' } }}>
        <PanelContentWidget title="Registrations" value="0" />
      </Grid>
      <Grid xs={12} sm={5.9} sx={{ marginTop: { xs: '10px', sm: '15px' } }}>
        <PanelContentWidget title="Amount of stores" value="0" />
      </Grid>
      <Grid xs={12} sm={5.9} sx={{ marginTop: { xs: '10px', sm: '20px' } }}>
        <PanelContentWidget title="Total payment" value="0" />
      </Grid>
      <Grid xs={12} sm={5.9} sx={{ marginTop: { xs: '10px', sm: '20px' } }}>
        <PanelContentWidget title="Zion commission" value="0" />
      </Grid>
      <Grid xs={12} sm={5.9} sx={{ marginTop: { xs: '10px', sm: '20px' } }}>
        <PanelContentWidget title="Underpaid (amount)" value="0" />
      </Grid>
      <Grid xs={12} sm={5.9} sx={{ marginTop: { xs: '10px', sm: '20px' } }}>
        <PanelContentWidget title="Partners" value="0" />
      </Grid>
    </Grid>
  );
}
