import React from 'react';
import ReactEcharts from 'echarts-for-react';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

export default function BarChart({ xAxis, yAxis }) {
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
    },
    yAxis:
      {
        splitNumber: 10,
        axisLabel: {
          formatter: isMobile ? null : '{value} $',
        },
        position: 'right',
      },
    series: [{
      name: yAxis,
      type: 'bar',
      data: yAxis,
      barWidth: '15px',
      itemStyle: {
        color: '#A5E6A7',
        borderType: 'dashed',
        barBorderRadius: [5, 5, 0, 0],
        emphasis: {
          color: '#65B567',
        },
      },
      tooltip: {
        formatter(params) {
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
      style={{ height: '400px', width: '100%' }}
      className="chart"
    />
  );
}
