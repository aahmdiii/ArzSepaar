import {styled} from '@mui/material/styles';
import Box, {BoxProps} from '@mui/material/Box';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import SvgIcon from '@mui/material/SvgIcon';
export interface IChartTypeTabBox extends BoxProps {
  chartStatus: string;
}
export interface IChartTypeImageBox extends BoxProps {
  chartStatus: boolean;
}

export const ChartTypeTabBox = styled(Box)<IChartTypeTabBox>(
  ({theme, chartStatus}) => ({
    border: '1px solid',
    borderColor:
      chartStatus === 'true'
        ? (theme.palette.success as ArzSepaarColor)[50]
        : (theme.palette.secondary as ArzSepaarColor)[500],
    color:
      chartStatus === 'true'
        ? (theme.palette.success as ArzSepaarColor)[400]
        : (theme.palette.tertiary as ArzSepaarColor)[300],
    backgroundColor:
      chartStatus === 'true'
        ? (theme.palette.secondary as ArzSepaarColor)[700]
        : theme.palette.secondary.main,
    borderRadius: '8px',
    transaction: '1s all ease-in-out',
  })
);

export const ImgContainer = styled(Box)<IChartTypeImageBox>(({ chartStatus }) => ({
  width: '35px',
  height: '35px',
  padding: '5px',
  cursor: 'pointer',
  img: {
    transition: '0.3s all ease-in-out',
    filter: chartStatus ? 'invert(40%) sepia(87%) saturate(1586%) hue-rotate(125deg) brightness(103%) contrast(93%)' : 'unset',
  }
}));
