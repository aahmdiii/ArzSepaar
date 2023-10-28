import Charts from '../../../../../../libs/theme/ui/src/lib/charts';
import Colors from '../../../../../../libs/theme/ui/src/config/variable/colors';
import { MultiPercentage, FilterContainer } from '@new-zion/theme-ui';
const Test = () => {
  const xAxisData = ['Category 1', 'Category 2', 'Category 3', 'Category 4'];
  const yAxisData = [10, 25, 15, 30];
  const dataTest = [
    { name: 'John', age: 30, city: 'New York' },
    { name: 'Alice', age: 25, city: 'Los Angeles' },
  ];
  const optionsLine: IOptionsLine = {
    smooth: true,
    itemStyle: {
      color: Colors.success['400'],
    },
    areaStyle: {
      color: Colors.success['400'],
      opacity: 0.15,
      border: [1, 'solid', Colors.success['400']],
    },
  };
  const optionBar: IOptionBar = {
    barWidth: '15px',
    itemStyle: {
      color: Colors.success['900'],
      barBorderRadius: [5, 5, 0, 0],
      emphasis: {
        color: Colors.success['400'],
      },
    },
  };
  const data = [
    {
      currency: 'BNB',
      sum: 10000,
      percentage: 20,
    },
    {
      currency: 'BTC',
      sum: 20000,
      percentage: 80,
    },
  ];

  return (
    <div>
      <Charts
        variant="bar"
        option={optionBar}
        yAxis={yAxisData}
        xAxis={xAxisData}
      />
      <Charts
        variant="line"
        option={optionsLine}
        yAxis={yAxisData}
        xAxis={xAxisData}
      />
      <MultiPercentage data={data} />
      <FilterContainer
        fileName={'test'}
        dataForDownload={dataTest}
        dataForDownloadPdf={dataTest}
      >
        test
      </FilterContainer>
    </div>
  );
};

export default Test;
