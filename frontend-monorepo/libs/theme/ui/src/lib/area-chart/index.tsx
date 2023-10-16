import {FC} from 'react';
import ReactEcharts from 'echarts-for-react';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {IData, IParams} from './model';

const AreaChart: FC<IData> = ({xAxis, yAxis}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const options = {
    grid: {
      show: true,
      width: isMobile ? '77%' : '85%',
      height: '80%',
      top: '10%',
      left: '5%',
      position: 'center',
      borderColor: '#DBECDE',
    },
    tooltip: {
      backgroundColor: '#0F172A',
      textStyle: {
        color: '#E2E8F0',
      },
    },
    xAxis: {
      show: !isMobile,
      data: xAxis,
      boundaryGap: false,
      axisLine: {
        lineStyle: {
          show: true,
          color: '#DBECDE'
        },
      },
      axisLabel: {
        color: '#5A606D',
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#DBECDE',
          type: 'solid',
        },
      },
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
    series: [{
      position: 'center',
      data: yAxis,
      name: yAxis,
      type: 'line',
      smooth: true,
      itemStyle: {
        color: '#65B567',
      },
      areaStyle: {
        color: '#65B567',
        opacity: 0.15,
        border: [1, 'solid', '#65B567'],
      },
      tooltip: {
        formatter (params: IParams) {
          return (
            `<div style="padding: 0 40px 0 5px" >
                <div style="font-size: 12px; font-weight: 500">${params.name}</div> <div style="font-size: 14px; font-weight: 600">${params.value} $</div>
            </div>`
          );
        },
      },
    }],
  };
  return (
    <ReactEcharts
      option={options}
      style={{height: '400px', width: '100%'}}
      className="chart"
    />
  );
}

export default AreaChart;
