import React, {FC} from 'react';
import Box from '@mui/material/Box';
import LineChart from '@new-zion/assets/svg/areaChart.svg';
import BarChart from '@new-zion/assets/svg/chartBar.svg';
import {ChartTypeTabBox, SvgContainer} from '../style';

export interface IChartTypeTab {
  chartType?: string,
  setChartType?: React.Dispatch<React.SetStateAction<string>>
}

const ChartTypeTab: FC<IChartTypeTab> = ({setChartType, chartType}) => {
  return (
    <Box display="flex" gap={1}>
      {setChartType &&
        <>
          <ChartTypeTabBox
            display="flex"
            alignItems="center"
            chartStatus={(chartType === 'line').toString()}
            onClick={() => setChartType('line')}
          >
            <SvgContainer>
              <BarChart/>
            </SvgContainer>
          </ChartTypeTabBox>
          <ChartTypeTabBox
            display="flex"
            alignItems="center"
            chartStatus={(chartType === 'bar').toString()}
            onClick={() => setChartType('bar')}
          >
            <SvgContainer>
              <LineChart/>
            </SvgContainer>
          </ChartTypeTabBox>
        </>
      }
    </Box>
  );
};

export default ChartTypeTab;
