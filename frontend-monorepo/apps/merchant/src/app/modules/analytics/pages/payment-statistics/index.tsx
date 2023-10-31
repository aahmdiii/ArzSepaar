import { FC } from 'react';
import { Charts } from '@new-zion/theme-ui';
import { useLocation } from 'react-router-dom';
import { optionBar, optionsLine, xAxisData, yAxisData } from './core/constant';

const PaymentStatistics: FC = () => {
  const location = useLocation();
  const chartType = location.pathname.split('/')[3];
  return (
    <span>
      {chartType === 'bar' ? (
        <Charts
          variant="line"
          option={optionsLine}
          yAxis={yAxisData}
          xAxis={xAxisData}
        />
      ) : (
        <Charts
          variant="bar"
          option={optionBar}
          yAxis={yAxisData}
          xAxis={xAxisData}
        />
      )}
    </span>
  );
};

export default PaymentStatistics;
