import Box from '@mui/material/Box';
import TopSection from '@support/app/modules/dashboard/core/components/TopSection';
import MiddleSection from '@support/app/modules/dashboard/core/components/MiddleSection';
import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { dashboardApi } from '@support/app/modules/dashboard/core/service';
import {
  IDataMonthly,
  IDataPreliminaryShares,
} from '@support/app/modules/dashboard/core/model';

const Dashboard = () => {
  const [fee, setFee] = useState<number>();
  const [commission, setCommission] = useState<number>();
  const [dataMonthly, setDataMonthly] = useState<IDataMonthly[]>();
  const [balance, setBalance] = useState<number>();
  const [dataPreliminaryShares, setDataPreliminaryShares] =
    useState<IDataPreliminaryShares[]>();
  const { mutate: getDailyNetwork, isLoading: dailyNetworkLoading } =
    useMutation(dashboardApi.dailyNetworkApi);
  const { mutate: getMonthlyBalance, isLoading: monthlyBalanceLoading } =
    useMutation(dashboardApi.monthlyBalanceApi);
  const { mutate: getDailyDeposit } = useMutation(dashboardApi.dailyDepositApi);
  useEffect(() => {
    getDailyNetwork(undefined, {
      onSuccess: ({ data }) => {
        let allFee = 0;
        let allCommission = 0;
        data.results.map((item: any) => {
          allFee += Number(item.fee);
          allCommission += Number(item.commission);
        });
        setFee(allFee);
        setCommission(allCommission);
      },
    });

    getMonthlyBalance(undefined, {
      onSuccess: ({ data }) => {
        setDataMonthly(data.results);
        const lastCreatedAt = data.results[0];
        let withdrawal = '';
        let payment = '';
        data.results.map((item: any) => {
          if (item.created_at === lastCreatedAt.created_at) {
            if (item.transaction_request_type === 'WITHDRAWAL') {
              withdrawal = item.value;
            } else {
              payment = item.value;
            }
            setBalance(Number(payment) - Number(withdrawal));
          }
        });
      },
    });
  }, []);
  useEffect(() => {
    getDailyDeposit(undefined, {
      onSuccess: ({ data }) => {
        setDataPreliminaryShares(data?.preliminary_shares);
      },
    });
  }, [dataPreliminaryShares]);
  return (
    <Box>
      <TopSection
        commission={commission}
        fee={fee}
        dailyNetworkLoading={dailyNetworkLoading}
        monthlyBalanceLoading={monthlyBalanceLoading}
        balance={balance}
      />
      <Box marginTop="20px">
        <MiddleSection
          dataMonthly={dataMonthly}
          dataPreliminaryShares={dataPreliminaryShares}
          monthlyBalanceLoading={monthlyBalanceLoading}
        />
      </Box>
    </Box>
  );
};

export default Dashboard;
