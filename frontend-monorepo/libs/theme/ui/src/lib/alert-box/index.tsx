import Box from '@mui/material/Box';
import {FC, ReactNode} from 'react';


export interface IAlertBox {
  children: ReactNode
}

export const AlertBox: FC<IAlertBox> = ({children}) => {
  return (
    <>
      <Box sx={{ backgroundColor: '#FFE6BC' }} padding={3} borderRadius={1} mt={2}>
        {children}
      </Box>
    </>
  )
}

export default AlertBox;
