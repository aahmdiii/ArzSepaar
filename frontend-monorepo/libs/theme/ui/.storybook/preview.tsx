import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import type { Preview } from '@storybook/react';
import Box from '@mui/material/Box';
import theme from '../src/config';

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
  decorators: [
    // eslint-disable-next-line @typescript-eslint/naming-convention
    (Story) => (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box
          minWidth={'500px'}
          display={'flex'}
          justifyContent={'center'}
          alignItems={'center'}
        >
          <Story />
        </Box>
      </ThemeProvider>
    ),
  ],
};

export default preview;
