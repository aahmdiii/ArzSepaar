import { FC } from 'react';
import ReactEcharts from 'echarts-for-react';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { IData, IParams } from './model';
import Colors from '../../config/variable/colors';

const Charts: FC<IData> = ({ xAxis, yAxis, variant, option }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isMiniMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const options = {
    grid: {
      show: true,
      width: isMiniMobile ? '79%' : isMobile ? '84%' : '85%',
      height: '80%',
      top: '10%',
      left: '5%',
      position: 'center',
      borderColor: Colors.secondary['A100'],
    },
    tooltip: {
      backgroundColor: Colors.tertiary['600'],
      textStyle: {
        color: Colors.secondary['500'],
      },
    },
    xAxis: {
      show: !isMobile,
      data: xAxis,
      boundaryGap: variant === 'bar',
      axisLine: {
        lineStyle: {
          show: true,
          color: Colors.secondary['A100'],
        },
      },
      axisLabel: {
        color: Colors.tertiary['800'],
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: Colors.secondary['A100'],
          type: 'solid',
        },
      },
      inverse: true,
    },
    yAxis: {
      splitNumber: 10,
      axisLabel: {
        formatter: isMobile ? null : '{value} $',
      },
      position: 'right',
      splitLine: {
        show: true,
        lineStyle: {
          color: '#DBECDE',
          type: 'solid',
        },
      },
    },
    series: [
      {
        position: 'center',
        name: yAxis,
        type: variant,
        data: yAxis,
        ...option,
        tooltip: {
          formatter (params: IParams) {
            return `<div style="padding: 0 40px 0 5px" >
                <div style="font-size: 12px; font-weight: 500">${params.name}</div> <div style="font-size: 14px; font-weight: 600">${params.value} $</div>
            </div>`;
          },
        },
      },
    ],
  };
  return (
    <ReactEcharts
      option={{ ...options }}
      style={{ height: '400px', width: '100%' }}
    />
  );
};

export default Charts;
