import {FC} from 'react';
import Typography from '@mui/material/Typography';
import Skeleton from '@mui/material/Skeleton';
import Box from '@mui/material/Box';
import {ZionColor} from '@mui/material/styles/createPalette';
import {ILabelValue} from '../label-value/model';
import Button from '@mui/material/Button';

const LabelValue: FC<ILabelValue> = ({label, value, isEdit, setOpen}) => {
  return (
    <Box display="flex" flexDirection="column" mb="15px">
      <Typography
        variant="small"
        color={(theme) => (theme.palette.primary as ZionColor)['contrastText']}
        sx={{opacity: '0.6'}}
      >
        {label}
      </Typography>
      <Box display="flex" gap={1}>
        <Typography
          variant="mediumSemiBold"
          color={(theme) => (theme.palette.primary as ZionColor)['dark']}
          sx={{wordBreak: 'break-all'}}
        >
          {value ? value : <Skeleton width='100px'/>}
        </Typography>
        {
          isEdit && setOpen && (
            <Box>
              <Button sx={{marginTop: 0}} onClick={() => setOpen(true)}>
                Edit
              </Button>
            </Box>
          )
        }
      </Box>
    </Box>
  )
}

export default LabelValue;
