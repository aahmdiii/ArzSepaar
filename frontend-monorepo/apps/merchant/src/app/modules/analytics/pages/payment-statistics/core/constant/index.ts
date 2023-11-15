import Colors from '../../../../../../../../../../libs/theme/ui/src/config/variable/colors';

export const optionBar: IOptionBar = {
  barWidth: '15px',
  itemStyle: {
    color: Colors.success['900'],
    barBorderRadius: [5, 5, 0, 0],
    emphasis: {
      color: Colors.success['400']
    },
  },
}

export const optionsLine: IOptionsLine = {
  smooth: true,
  itemStyle: {
    color: Colors.success['400'],
  },
  areaStyle: {
    color: Colors.success['400'],
    opacity: 0.15,
    border: [1, 'solid', Colors.success['400']],
  }
}
