import { createTheme } from '@mui/material/styles';
import colors from './colors';

const customTheme = createTheme({
  palette: {
    primary: {
      main: colors.bgGreen,
    },
    success: {
      main: colors.success,
      light: colors.bgGreen,
      dark: colors.success,
    },
    grey: {
      main: colors.grey,
    },
    baGray: {
      main: colors.bgGray,
    },
    greenBtn: {
      main: colors.bgGreen,
      contrastText: colors.textWhite,
    },
  },
  typography: {
    fontFamily: 'Montserrat, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif;',
    fontSize: 14,
    h1: {
      fontSize: '24px',
    },
    h2: {
      fontSize: '2rem',
    },
    subtitle1: {
      fontSize: '1.2rem',
    },
    body1: {
      fontSize: 14,
    },
    body2: {
      fontSize: 16,
      fontWeight: 600,
    },
  },
  components: {
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiInputBase-input': {
            padding: '10px',
            backgroundColor: colors.bgGray,
            borderRadius: '8px',
          },
          '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
            border: 'none',
          },
          '& .MuiOutlinedInput-notchedOutline': {
            border: 'none',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          marginTop: 14,
          textTransform: 'capitalize',
          borderRadius: 8,
          padding: '8px 25px',
          '&:disabled': {
            opacity: 0.6,
          },
        },
      },
      variants: [
        {
          props: { variant: 'contained', size: 'large' },
          style: {
            backgroundColor: colors.bgGreen,
            padding: '10px 40px',
            color: colors.textWhite,
          },
        },
        {
          props: { variant: 'outlined', size: 'small' },
          style: {
            padding: '0 10px',
          },
        },
        {
          props: { variant: 'text', size: 'small' },
          style: {
            padding: 3,
            fontWeight: 500,
            justifyContent: 'flex-start',
            marginTop: 0,
            fontSize: 13,
            '&:hover': {
              backgroundColor: 'transparent',
            },
          },
        },
        {
          props: { variant: 'text', disabled: true },
          style: {
            color: `${colors.bgGreen}!important`,
          },
        },
        {
          props: { variant: 'contained', disabled: true },
          style: {
            color: `${colors.textWhite}!important`,
            backgroundColor: `${colors.bgGreen}!important`,
          },
        },
        {
          props: { variant: 'outlined', disabled: true },
          style: {
            color: `${colors.bgGreen}!important`,
            borderColor: `${colors.bgGreen}!important`,
          },
        },
        {
          props: { variant: 'outlined', colorText: 'black' },
          style: {
            color: '#000',
          },
        },
      ],
    },
    MuiFormControlLabel: {
      cursor: 'pointer',
      '& .MuiFormControlLabel-label': {
        fontSize: '12px',
        fontWeight: 600,
        marginLeft: '6px',
      },
    },
  },
});

export default customTheme;
