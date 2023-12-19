import Box from '@mui/material/Box';
import {FC, ReactNode} from 'react';

export interface IAlertBox {
  children: ReactNode;
}

export const WarningContainer: FC<IAlertBox> = ({ children }) => {
  return (
    <Box
      sx={{ backgroundColor: '#FFE6BC' }}
      padding={3}
      borderRadius={2}
      mt={2}
    >
      {children}
    </Box>
  );
};

WarningContainer.displayName = 'AlertBox';
export default WarningContainer;
