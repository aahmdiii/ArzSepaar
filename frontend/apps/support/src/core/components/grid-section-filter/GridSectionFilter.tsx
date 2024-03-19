import React, { FC } from 'react';
import { WithChildren } from '@support/core/models';
import Grid from '@mui/material/Grid';

export const GridSection: FC<WithChildren> = ({children}) => {
  return (
    <Grid item xs={12} lg={5} xl={3.5}>
      {children}
    </Grid>
  );
};
