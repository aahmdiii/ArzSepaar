import ReactEcharts from 'echarts-for-react';
import React, { FC } from 'react';
import { IDataPreliminaryShares } from '@support/app/modules/dashboard/core/model';
import Skeleton from '@mui/material/Skeleton';

type RadarChart = {
  dataPreliminaryShares: IDataPreliminaryShares[] | undefined;
};
const RadarChart: FC<RadarChart> = ({ dataPreliminaryShares }) => {
  if (!dataPreliminaryShares) {
    return <Skeleton variant="rectangular" height="300px" />;
  }
  const mappedData = dataPreliminaryShares?.map((e) => ({
    name: e.preliminary.toLowerCase(),
    max: e.value,
  })) || [{ name: '', max: '' }];

  const radarData =
    dataPreliminaryShares?.map((share) => Number(share.percentage)) || [];
  const option = {
    legend: {
      data: ['Allocated Budget'],
    },
    radar: {
      indicator: mappedData,
      name: {
        textStyle: {
          fontSize: 12,
        },
      },
    },
    tooltip: {
      show: true,
    },
    series: [
      {
        type: 'radar',
        areaStyle: {
          normal: {
            color: '#C9EECA',
            borderColor: '#00FF00',
          },
        },
        lineStyle: {
          normal: {
            color: '#09BA69',
          },
        },
        itemStyle: {
          normal: {
            borderColor: '#09BA69',
          },
        },
        toolbox: {
          show: true,
          orient: 'vertical',
          left: 'right',
          top: 'center',
          feature: {
            dataZoom: {
              show: true,
              title: {
                zoom: 'Zoom In',
                back: 'Zoom Out',
              },
            },
          },
        },
        data: [
          {
            value: radarData,
          },
        ],
      },
    ],
  };
  return <ReactEcharts option={option} className="echarts-for-react" />;
};

export default RadarChart;
