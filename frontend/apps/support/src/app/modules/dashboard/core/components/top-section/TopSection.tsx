import { FC } from 'react';
import Box from '@mui/material/Box';
import WidgetCard from '@support/app/modules/dashboard/core/components/top-section/widgetCard';
import StyledWidget from '@support/app/modules/dashboard/core/style';
import Typography from '@mui/material/Typography';
import searching from '../../assets/searching.png';
import { MainContainer } from '@new-arzsepaar/theme-ui';
import MapChart from '@support/app/modules/dashboard/core/components/top-section/MapChart';
import {useProfileContext} from '@support/core/context/ProfileProvider';

type Top = {
  commission: number | undefined;
  fee: number | undefined;
  monthlyBalanceLoading: boolean;
  dailyNetworkLoading: boolean;
  balance: number | undefined;
};
const TopSection: FC<Top> = ({
  commission,
  fee,
  dailyNetworkLoading,
  monthlyBalanceLoading,
  balance,
}) => {
  const { profile } = useProfileContext();
  return (
    <Box width="100%" flexDirection={{xs: 'column', xxl: 'row'}} display="flex" justifyContent="space-between" gap={2}>
      <Box width={{xs: '100%', xxl: '40%'}} display="flex" flexDirection="column">
        <Box width="100%" display="flex" justifyContent="space-between" gap={2}>
          <StyledWidget>
            <Box padding="15px" display="flex">
              <Box width="50%" display="flex" flexDirection="column">
                <Typography variant="xxSmallSemiBold">
                  Welcome Back {profile?.first_name ? profile?.first_name : ''}
                </Typography>
                <Typography sx={{ marginTop: '10px' }} variant="smallMedium">
                  ArzSepaar Support
                </Typography>
              </Box>
              <Box display="flex" alignItems="end">
                <img
                  width="90px"
                  height="90px"
                  src={searching}
                  alt="searching"
                />
              </Box>
            </Box>
          </StyledWidget>
          <WidgetCard
            title="Network fee"
            value={fee?.toFixed(6)}
            isLoading={dailyNetworkLoading}
            percent="+0"
          />
        </Box>
        <Box
          width="100%"
          display="flex"
          justifyContent="space-between"
          gap={2}
          marginTop="20px"
        >
          <WidgetCard
            title="ArzSepaar commission"
            value={commission?.toFixed(6)}
            isLoading={dailyNetworkLoading}
            percent="+0"
          />
          <WidgetCard
            title="Balance"
            value={balance}
            percent="+0"
            isLoading={monthlyBalanceLoading}
          />
        </Box>
      </Box>
      <Box width={{xs: '100%', xxl: '58%'}}>
        <MainContainer>
          <MapChart />
        </MainContainer>
      </Box>
    </Box>
  );
};

export default TopSection;
