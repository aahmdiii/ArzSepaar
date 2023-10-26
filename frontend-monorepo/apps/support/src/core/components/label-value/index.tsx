import {FC} from 'react';
import Typography from '@mui/material/Typography';
import Skeleton from '@mui/material/Skeleton';
import Box from '@mui/material/Box';
import {ZionColor} from '@mui/material/styles/createPalette';
import {ILabelValue} from '../label-value/model';

const LabelValue: FC<ILabelValue> = ({label, value}) => {
  return (
    <Box display="flex" flexDirection="column" mb="15px">
      <Typography
        variant="small"
        color={(theme) => (theme.palette.primary as ZionColor)['contrastText']}
        sx={{opacity: '0.6'}}
      >
        {label}
      </Typography>
      <Typography
        variant="mediumSemiBold"
        color={(theme) => (theme.palette.primary as ZionColor)['dark']}
      >
        {value ? value : <Skeleton width='100px'/>}
      </Typography>
    </Box>
  )
}

export default LabelValue;
