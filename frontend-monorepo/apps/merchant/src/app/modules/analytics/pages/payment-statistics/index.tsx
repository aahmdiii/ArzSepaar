import {FC} from 'react';
import {Charts} from '@new-zion/theme-ui';
import {useLocation} from 'react-router-dom';
import Box from '@mui/material/Box';
import {optionBar, optionsLine, xAxisData, yAxisData} from './core/constant';
import {ZionColor} from '@mui/material/styles/createPalette';

const PaymentStatistics: FC = () => {
  const location = useLocation();
  const chartType = location.pathname.split('/')[3];
  return (
    <Box padding="20px">
      {chartType === 'bar' ? (
        <Box
          borderRadius="8px"
          sx={{backgroundColor: (theme) => (theme.palette.secondary as ZionColor)['300']}}
        >
          <Charts
            variant="line"
            option={optionsLine}
            yAxis={yAxisData}
            xAxis={xAxisData}
          />
        </Box>
      ) : (
        <Box
          borderRadius="8px"
          sx={{backgroundColor: (theme) => (theme.palette.secondary as ZionColor)['300']}}
        >
          <Charts
            variant="bar"
            option={optionBar}
            yAxis={yAxisData}
            xAxis={xAxisData}
          />
        </Box>
      )}
    </Box>
  );
};

export default PaymentStatistics;
