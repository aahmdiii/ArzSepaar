import { createTheme } from '@mui/material/styles';
import colors from './colors';

const theme = createTheme();
const customTheme = createTheme({
  breakpoints: {
    values: {
      xs: 250,
      sm: 600,
      md: 960,
      lg: 1280,
      xl: 1920,
    },
  },
  palette: {
    primary: {
      main: colors.bgGreen,
    },
    success: {
      main: colors.success,
      light: colors.bgGreen,
      dark: colors.success,
    },
    error: {
      main: colors.red,
      contrastText: colors.red,
    },
    grey: {
      main: colors.grey,
      secondary: colors.graysSecondaryText,
    },
    baGray: {
      main: colors.bgGray,
      secondary: colors.bgGrayBox,
    },
    greenBtn: {
      main: colors.bgGreen,
      contrastText: colors.white,
    },
    grayText: {
      primary: colors.primaryText,
      secondary: colors.secondaryText,
      alpha: colors.alphaText,
      beta: colors.disableText,
      gama: colors.gamaText,
      gamaTextLight: colors.gamaTextLight,
      disable: colors.disableInputText,
    },
    white: {
      main: colors.white,
    },
    green600: {
      main: colors.green600,
    },
    green900: {
      main: colors.green900,
    },
    green500: {
      main: colors.green500,
    },
    gray100: {
      main: colors.gray100,
    },
    green400: {
      main: colors.green400,
    },
    disable: {
      main: colors.disableInputLabel,
    },
    lightBgColor: {
      main: colors.lightBgColor,
    },
    lightBorder: {
      main: colors.lightBorder,
    },
    gray400: {
      main: colors.gray400,
    },
    gray500: {
      main: colors.gray500,
    },
    gray300: {
      main: colors.gray300,
    },
    gray600: {
      main: colors.gray600,
    },
    gray700: {
      main: colors.gray700,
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
    small: {
      fontSize: '14px',
      fontWeight: '400',
    },
    smallSemiBold: {
      fontSize: '14px',
      fontWeight: '600',
    },
    smallBold: {
      fontSize: '14px',
      fontWeight: '700',
    },
    smallMedium: {
      fontSize: '14px',
      fontWeight: '500',
    },
    smallMediumSemiBold: {
      fontSize: '14px',
      fontWeight: '600',
    },
    smallMediumBold: {
      fontSize: '14px',
      fontWeight: '700',
    },
    xxxSmall: {
      fontSize: '10px',
      fontWeight: '500',
    },
    xxxSmallSemiBold: {
      fontSize: '10px',
      fontWeight: '600',
    },
    xxSmallSemiBold: {
      fontSize: '12px',
      fontWeight: '600',
    },
    xxSmallBold: {
      fontSize: '12px',
      fontWeight: '700',
    },
    xxSmallMedium: {
      fontSize: '12px',
      fontWeight: '500',
    },
    xMedium: {
      fontSize: '16px',
      fontWeight: '400',
    },
    medium: {
      fontSize: '16px',
      fontWeight: '500',
    },
    mediumSemiBold: {
      fontSize: '16px',
      fontWeight: '600',
    },
    mediumBold: {
      fontSize: '16px',
      fontWeight: '700',
    },
    large: {
      fontSize: '17px',
      fontWeight: '400',
    },
    largeMedium: {
      fontSize: '17px',
      fontWeight: '500',
    },
    largeBold: {
      fontSize: '17px',
      fontWeight: '700',
    },
    xLarge: {
      fontSize: '24px',
      fontWeight: '700',
    },
    xLargeMedium: {
      fontSize: '24px',
      fontWeight: '500',
    },
    xxLargeMedium: {
      fontSize: '24px',
      fontWeight: '900',
    },
    xxLarge: {
      fontSize: '30px',
      fontWeight: '400',
    },
    xxxLarge: {
      fontSize: '30px',
      fontWeight: '700',
    },
    regular: {
      fontSize: '20px',
      fontWeight: '100',
    },
    regularBold: {
      fontSize: '20px',
      fontWeight: '700',
    },
    body1: {
      fontSize: 14,
    },
    body2: {
      fontSize: 16,
      fontWeight: 600,
    },
    darkText: {
      color: colors.primaryText,
    },
    xSmallDarkText: {
      fontSize: '10px',
      fontWeight: 'bold',
    },
    smallDarkText: {
      fontSize: '12px',
      fontWeight: 'bold',
    },
  },
  components: {
    MuiTextField: {
      styleOverrides: {
        root: {
          width: '100%',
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
      variants: [
        {
          props: { variant: 'filled' },
          style: {
            '& .MuiInputBase-input': {
              paddingTop: 25,
            },
          },
        },
        {
          props: { variant: 'filled', disabled: true },
          style: {
            '& .Mui-disabled:before': {
              borderBottom: 'none!important',
            },
            '& .Mui-disabled': {
              backgroundColor: 'unset!important',
              color: `${colors.disableInputLabel}!important`,
              fontWeight: '600!important',
              fontSize: '14px!important',
            },
            '& .MuiInputBase-input': {
              paddingTop: 25,
              backgroundColor: `${colors.disableInput}!important`,
              color: `${colors.disableInputText}!important`,
              '-webkit-text-fill-color': 'unset!important',
              fontWeight: '600!important',
            },
          },
        },
        {
          props: { variant: 'outlined', multiline: true },
          style: {
            '& .MuiInputBase-multiline': {
              padding: 0,
            },
          },
        },
      ],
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
            color: colors.white,
          },
        },
        {
          props: { variant: 'contained', size: 'small' },
          style: {
            backgroundColor: colors.bgGreen,
            padding: '10px 25px',
            color: colors.white,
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
            color: `${colors.white}!important`,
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
        {
          props: { variant: 'text', colorText: 'black' },
          style: {
            color: '#1E293B',
            padding: 0,
          },
        },
        {
          props: { variant: 'text', colorText: 'green' },
          style: {
            color: 'bgGreen',
            padding: 0,
          },
        },
      ],
    },
    MuiFormControlLabel: {
      cursor: 'pointer',
      styleOverrides: {
        label: {
          fontSize: 12,
          fontWeight: 600,
          color: colors.alphaText,
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: colors.bgGray,
        },
      },
      variants: [
        {
          props: { variant: 'transparent' },
          style: {
            color: colors.gray300,
            backgroundColor: colors.gray200,
            width: 24,
            height: 26,
            padding: 1,
            border: '1px solid',
            borderRadius: 7,
            borderColor: colors.gray300,
            '&.Mui-checked': {
              color: colors.white,
              backgroundColor: colors.white,
            },
          },
        },
      ],
    },
    MuiTableCell: {
      styleOverrides: {
        root: {},
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:nth-of-type(odd)': {
            backgroundColor: colors.gray400,
          },
          '& td': {
            border: 0,
            color: colors.secondaryText,
            padding: '16px 16px 16px 16px',
            fontSize: 12,
            fontWeight: '500',
            [theme.breakpoints.down('sm')]: {
              fontSize: 11,
            },
            [theme.breakpoints.down(500)]: {
              padding: '16px 7px 16px 7px',
              fontSize: 10,
            },
          },
          '& th': {
            backgroundColor: colors.white,
            border: 0,
            color: colors.alphaText,
            fontSize: 12,
            padding: '16px 20px  16px  20px',
            [theme.breakpoints.down('sm')]: {
              fontSize: 11,
            },
          },
        },
      },
    },
    MuiSvgIcon: {
      styleOverrides: {
        root: {
          cursor: 'pointer',
          '&:hover': {
            color: colors.disableInputText,
            transitionProperty: 'color',
            transitionDuration: '100ms',
          },
        },
      },
    },
    MuiSkeleton: {
      variants: [
        {
          props: { variant: 'text', animation: 'wave' },
          style: {
            width: '100px',
            height: '30px',
          },
        },
        {
          props: { variant: 'text', animation: 'wave', width: 'large' },
          style: {
            width: '100px',
            height: '70px',
          },
        },
      ],
    },
  },
});

export default customTheme;
