import React, { FC } from 'react';
import Box from '@mui/material/Box';
import LineChart from '/assets/areaChart.svg';
import BarChart from '/assets/chartBar.svg';
import { ChartTypeTabBox, ImgContainer } from '../style';

export interface IChartTypeTab {
  chartType?: string,
  setChartType?: React.Dispatch<React.SetStateAction<string>>
}

const ChartTypeTab: FC<IChartTypeTab> = ({ setChartType, chartType }) => {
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
            <ImgContainer chartStatus={chartType === 'line'}>
              <img src={BarChart} alt=""/>
            </ImgContainer>
          </ChartTypeTabBox>
          <ChartTypeTabBox
            display="flex"
            alignItems="center"
            chartStatus={(chartType === 'bar').toString()}
            onClick={() => setChartType('bar')}
          >
            <ImgContainer chartStatus={chartType === 'bar'}>
              <img src={LineChart} alt=""/>
            </ImgContainer>
          </ChartTypeTabBox>
        </>
      }
    </Box>
  );
};

export default ChartTypeTab;
