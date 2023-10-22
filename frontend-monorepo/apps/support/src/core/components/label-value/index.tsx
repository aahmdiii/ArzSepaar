import {FC} from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import {ZionColor} from '@mui/material/styles/createPalette';
import {ILabelValue} from '@support/src/core/components/label-value/model';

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
        {value}
      </Typography>
    </Box>
  )
}

export default LabelValue;
