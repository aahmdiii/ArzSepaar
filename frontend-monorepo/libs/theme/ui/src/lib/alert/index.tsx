import Typography from '@mui/material/Typography';
import {FC, ReactNode} from 'react';


export interface ISuccessAlert {
  children: ReactNode
}

export const SuccessAlert:FC<ISuccessAlert> = ({ children }) => {
  return (
    <>
      <Typography color="success.400">
        {children}
      </Typography>
    </>
  )
}

SuccessAlert.displayName = 'SuccessAlert';
export default SuccessAlert;
