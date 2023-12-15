import { FC } from 'react';
import Box from '@mui/material/Box';
import RadarChart from '@support/app/modules/dashboard/core/components/RadarChart';
import { MainContainer } from '@new-zion/theme-ui';
import BarChart from '@support/app/modules/dashboard/core/components/BarChart';
import {
  IDataMonthly,
  IDataPreliminaryShares,
} from '@support/app/modules/dashboard/core/model';
import moment from 'moment';

type Middle = {
  dataMonthly: IDataMonthly[] | undefined;
  dataPreliminaryShares: IDataPreliminaryShares[] | undefined;
  monthlyBalanceLoading: boolean;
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
  return (
    <Box width="100%" display="flex" gap={2} justifyContent="space-between">
      <Box width="58%" height="100%">
        <MainContainer>
          <Box padding="10px">
            <RadarChart dataPreliminaryShares={dataPreliminaryShares} />
          </Box>
        </MainContainer>
      </Box>
      <Box width="40%" height="100%">
        <MainContainer>
          <Box padding="10px">
            <BarChart
              withdrawal={withdrawal}
              payment={payment}
              createdAt={createdAt}
              monthlyBalanceLoading={monthlyBalanceLoading}
            />
          </Box>
        </MainContainer>
      </Box>
    </Box>
  );
};

export default MiddleSection;
