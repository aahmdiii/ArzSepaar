import {FC} from 'react';
import Typography from '@mui/material/Typography';

export interface ISubscriptionTitle {
  title: string
}

const SubscriptionTitle:FC<ISubscriptionTitle> = ({ title }) => {
  return (
    <Typography variant="largeBold">
      {title}
    </Typography>
  )
}


export default SubscriptionTitle;
