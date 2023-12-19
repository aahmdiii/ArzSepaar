interface IOptionBar {
  barWidth: string;
  itemStyle: {
    color: string;
    barBorderRadius: [number, number, number, number];
    emphasis: {
      color: string;
    };
  };
}

interface IOptionsLine {
  smooth: boolean;
  itemStyle: {
    color: string;
  };
  areaStyle: {
    color: string;
    opacity: number;
    border: [number, 'solid', string];
  };
}
