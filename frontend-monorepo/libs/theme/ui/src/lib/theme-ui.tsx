import { ThemeProvider } from '@mui/material';
import { FC, ReactNode } from 'react';
import theme from '../config';
import CssBaseline from '@mui/material/CssBaseline';

type Props = {
  children: ReactNode;
};
export const MuiTheme: FC<Props> = ({ children }) => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
};
