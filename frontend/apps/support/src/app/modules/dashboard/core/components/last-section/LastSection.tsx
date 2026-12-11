import { MainContainer } from '@new-arzsepaar/theme-ui';
import { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React from 'react';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import { IListRange } from '@support/app/modules/dashboard/core/model';
import TableSection from '@support/app/modules/dashboard/core/components/last-section/Table';

type LastSession = {
  dataDailyNetwork: IListRange[] | undefined;
};
const LastSection: FC<LastSession> = ({ dataDailyNetwork }) => {
  return (
    <Box width="100%">
      <MainContainer>
        <Box padding="10px">
          <Typography
            variant="largeBold"
            color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
          >
            Fee percentage
          </Typography>
        </Box>
        <TableSection listRange={dataDailyNetwork} />
      </MainContainer>
    </Box>
  );
};

export default LastSection;
