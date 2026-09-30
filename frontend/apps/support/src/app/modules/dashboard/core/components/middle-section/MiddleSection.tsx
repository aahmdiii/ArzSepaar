import React, { FC } from 'react';
import Box from '@mui/material/Box';
import RadarChart from '@support/app/modules/dashboard/core/components/middle-section/RadarChart';
import { MainContainer } from '@new-arzsepaar/theme-ui';
import BarChart from '@support/app/modules/dashboard/core/components/middle-section/BarChart';
import {
  IDataMonthly,
  IDataPreliminaryShares,
  IListRange,
} from '@support/app/modules/dashboard/core/model';
import moment from 'moment';
import Typography from '@mui/material/Typography';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

type Middle = {
  dataMonthly: IDataMonthly[] | undefined;
  dataPreliminaryShares: IDataPreliminaryShares[] | undefined;
  monthlyBalanceLoading: boolean;
  dataDailyNetwork: IListRange[] | undefined;
};
const MiddleSection: FC<Middle> = ({
  dataMonthly,
  dataPreliminaryShares,
  monthlyBalanceLoading,
}) => {
  const payment: any = [];
  const withdrawal: any = [];
  const createdAt: any = [];
  dataMonthly?.forEach((i: IDataMonthly) => {
    createdAt.push(moment(i.created_at).format('ll'));
    if (i.transaction_request_type === 'PAYMENT') {
      payment.push(i.value);
    }
    if (i.transaction_request_type === 'WITHDRAWAL') {
      withdrawal.push(i.value);
    }
  });
  const allCreatedAt: string[] = Array.from(new Set(createdAt));

  return (
    <Box width="100%" flexDirection={{xs: 'column', xl: 'row'}} display="flex" gap={2} justifyContent="space-between">
      <Box width={{xs: '100%', xl:'58%'}}>
        <MainContainer>
          <Box padding="10px">
            <Typography
              variant="largeBold"
              color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
            >
              Daily transactions
            </Typography>
            <BarChart
              withdrawal={withdrawal}
              payment={payment}
              createdAt={allCreatedAt}
              monthlyBalanceLoading={monthlyBalanceLoading}
            />
          </Box>
        </MainContainer>
      </Box>
      <Box width={{xs: '100%', xl:'40%'}}>
        <MainContainer>
          <Box padding="10px">
            <Typography
              variant="largeBold"
              color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
            >
              Preliminary shares
            </Typography>
            <RadarChart dataPreliminaryShares={dataPreliminaryShares} />
          </Box>
        </MainContainer>
      </Box>
    </Box>
  );
};

export default MiddleSection;
