import { CssBaseline, ThemeProvider } from '@mui/material';
import { withThemeFromJSXProvider } from '@storybook/addon-styling';
import theme from '@/core/theme';

/* snipped for brevity */

export const decorators = [
    withThemeFromJSXProvider({
        themes: {
            light: theme,
            dark: theme,
        },
        defaultTheme: 'light',
        Provider: ThemeProvider,
        GlobalStyles: CssBaseline,
    })];