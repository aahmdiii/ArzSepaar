import { styled } from '@mui/material/styles';
import Box, { BoxProps } from '@mui/material/Box';
import { ZionColor } from '@mui/material/styles/createPalette';
import SvgIcon from '@mui/material/SvgIcon';

export interface IBoxFilterDate extends BoxProps {
  active: string;
}

export const BoxFilterDate = styled(Box)<IBoxFilterDate>(
  ({ theme, active }) => ({
    border: '1px solid',
    borderColor: (theme.palette.success as ZionColor)['300'],
    color: (theme.palette.success as ZionColor)['300'],
    borderRadius: 8,
    textAlign: 'center',
    cursor: 'pointer',
    filter: active === 'true' ? '' : 'grayscale(100%)',
  })
);

export interface IChartTypeTabBox extends BoxProps {
  charttype: string;
}

export const ChartTypeTabBox = styled(Box)<IChartTypeTabBox>(
  ({ theme, charttype }) => ({
    border: '1px solid',
    borderColor:
      charttype === 'true'
        ? (theme.palette.success as ZionColor)[50]
        : (theme.palette.secondary as ZionColor)[500],
    color:
      charttype === 'true'
        ? (theme.palette.success as ZionColor)[400]
        : (theme.palette.tertiary as ZionColor)[300],
    backgroundColor:
      charttype === 'true'
        ? (theme.palette.secondary as ZionColor)[700]
        : theme.palette.secondary.main,
    borderRadius: '8px',
    transaction: '1s all ease-in-out',
  })
);

export const SvgContainer = styled(SvgIcon)(() => ({
  width: '35px',
  height: '35px',
  padding: '5px',
}));
