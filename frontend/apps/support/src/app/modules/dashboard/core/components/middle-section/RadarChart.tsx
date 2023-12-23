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
    max: 100,
  })) || [{ name: '', max: 100}];

  const radarData =
    dataPreliminaryShares?.map((share) => Number(share.percentage)) || [];
  const option = {
    legend: {
      data: ['Preliminary shares'],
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
      formatter: function (params: any) {
        let tooltipContent = 'Preliminary shares' + params.name + '<br/>';

        for (let i = 0; i < mappedData.length; i++) {
          tooltipContent += mappedData[i].name + ': ' + radarData[i] + `${radarData[i] === 0 ? '' : ' %'}<br/>`;
        }

        return tooltipContent;
      },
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
