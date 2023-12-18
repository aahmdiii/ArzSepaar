import React, { FC } from 'react';
import Box from '@mui/material/Box';
import LineChart from '@new-zion/assets/svg/areaChart.svg';
import BarChart from '@new-zion/assets/svg/chartBar.svg';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChartTypeTabBox, SvgContainer } from '../style';

const ChartTypeTab: FC = () => {
  const navigate = useNavigate();
  const location = useLocation().pathname.split('/')[3];
  return (
    <Box>
      <Box display="flex" gap={1}>
        <ChartTypeTabBox
          display="flex"
          alignItems="center"
          charttype={(location === 'line').toString()}
          onClick={() => navigate('/analytics/payment/line')}
        >
          <SvgContainer>
            <BarChart />
          </SvgContainer>
        </ChartTypeTabBox>
        <ChartTypeTabBox
          display="flex"
          alignItems="center"
          charttype={(location === 'bar').toString()}
          onClick={() => navigate('/analytics/payment/bar')}
        >
          <SvgContainer>
            <LineChart />
          </SvgContainer>
        </ChartTypeTabBox>
      </Box>
    </Box>
  );
};

export default ChartTypeTab;
