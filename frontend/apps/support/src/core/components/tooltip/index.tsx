import {FC} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';

type TooltipProps = {
  tooltipText: string;
  mainText: string;
}
const TooltipDate: FC<TooltipProps> = ({tooltipText, mainText}) => {
  return (
    <Tooltip
      placement="top"
      title={
        <Typography
          variant="xxSmallMedium"
          color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['main']}
          sx={{display: 'flex', justifyContent: 'center'}}
        >
          {tooltipText}
        </Typography>
      }
      arrow
    >
      <Box>
        {mainText}
      </Box>
    </Tooltip>
  );
};

export default TooltipDate;
