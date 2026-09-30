import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import { FC } from 'react';
import Skeleton from '@mui/material/Skeleton';

type PropsCard = {
  value: string | JSX.Element;
  label: string;
}
const Card:FC<PropsCard> = ({value, label}) => {
  return(
    <Box display="flex" flexDirection="column">
      <Typography variant="largeBold">
        {label}
      </Typography>
      <Typography variant="regularBold" color={(theme) => (theme.palette.primary as ArzSepaarColor)['main']}>
        {value ? value : <Skeleton width='100px'/>}
      </Typography>
    </Box>
  );
}

export default Card;
