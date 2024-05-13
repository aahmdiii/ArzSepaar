import colors from './colors';
import { Theme } from '@mui/material/styles/createTheme';

const components = (theme: Theme) => {
  return {
    MuiTextField: {
      styleOverrides: {
        root: {
          width: '100%',
          '& .MuiInputBase-input': {
            padding: '10px',
            backgroundColor: colors.secondary['100'],
            borderRadius: '8px',
          },
          '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
            border: 'none',
          },
          '& .MuiOutlinedInput-notchedOutline': {
            border: 'none',
          },
          '& .MuiInputBase-formControl': {
            paddingLeft: 0,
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
              color: `${colors.tertiary['300']}!important`,
              fontWeight: '600!important',
              fontSize: '14px!important',
            },
            '& .MuiInputBase-input': {
              paddingTop: 25,
              backgroundColor: `${colors.secondary['100']}!important`,
              color: `${colors.tertiary['200']}!important`,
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
          props: { variant: 'contained' },
          style: {
            color: colors.secondary.main,
            '&:hover': {
              backgroundColor: colors.success['main'],
            },
          },
        },
        {
          props: { variant: 'contained', size: 'large' },
          style: {
            backgroundColor: colors.primary,
            padding: '10px 40px',
            color: colors.secondary.main,
            '&:hover': {
              backgroundColor: colors.success['main'],
            },
          },
        },
        {
          props: { variant: 'contained', size: 'small' },
          style: {
            backgroundColor: colors.success['400'],
            padding: '10px 25px',
            color: colors.secondary.main,
            '&:hover': {
              backgroundColor: colors.success['400'],
            },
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
            justifyContent: 'flex-wallet',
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
            color: `${colors.primary.main}!important`,
          },
        },
        {
          props: { variant: 'contained', disabled: true },
          style: {
            color: `${colors.secondary.main}!important`,
            backgroundColor: `${colors.primary.main}!important`,
            '&:hover': {
              backgroundColor: colors.success['main'],
            },
          },
        },
        {
          props: { variant: 'outlined', disabled: true },
          style: {
            color: `${colors.success['50']}!important`,
            borderColor: `${colors.success['50']}!important`,
          },
        },
        {
          props: { variant: 'outlined', colorText: 'black' },
          style: {
            color: colors.tertiary['100'],
          },
        },
        {
          props: { variant: 'text', size: 'medium' },
          style: {
            color: `${colors.primary['contrastText']}`,
            padding: '5px',
          },
        },
        {
          props: { variant: 'text', color: 'error' },
          style: {
            color: `${colors.error['main']}!important`,
            padding: '5px!important',
          },
        },
        {
          props: { variant: 'contained', color: 'error' },
          style: {
            padding: '5px!important',
            '&:hover': {
              backgroundColor: colors.error['main'],
            },
          },
        },
        {
          props: { variant: 'text', size: 'large' },
          style: {
            color: `${colors.primary['contrastText']}!important`,
            padding: '5px',
          },
        },
        {
          props: { variant: 'text' },
          style: {
            color: colors.success['main'],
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
          color: colors.tertiary['100'],
          width: 'max-content'
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: colors.secondary['100'],
        },
      },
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
            backgroundColor: colors.secondary['300'],
          },
          '& td': {
            border: 0,
            color: colors.primary.contrastText,
            padding: '16px 16px 16px 16px',
            fontSize: 12,
            fontWeight: '500',
            // [theme.breakpoints.down('sm')]: {
            //   fontSize: 11,
            // },
            [theme.breakpoints.down('sm')]: {
              padding: '16px 7px 16px 7px',
              fontSize: 10,
            },
          },
          '& th': {
            backgroundColor: colors.secondary.main,
            border: 0,
            color: colors.tertiary['100'],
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
          transition: '0.3s all ease-in-out',
          '&:hover': {
            color: colors.tertiary['200'],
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
    MuiCard: {
      variants: [
        {
          props: { variant: 'outlined' },
          style: {
            borderRadius: '12px',
          },
        },
      ],
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          textAlign: 'left',
          verticalAlign: 'middle',
          color: colors.primary.light,
          padding: '14px 0',
          '&.active': {
            color: colors.success[400],
            img: {
              filter: 'invert(40%) sepia(87%) saturate(1586%) hue-rotate(125deg) brightness(103%) contrast(93%)',
            },
            fontWeight: '600',
            '&.active::after': {
              content: '\'\'',
              position: 'absolute',
              backgroundColor: colors.success[400],
              right: 0,
              top: '10px',
              bottom: '10px',
              width: '8px',
              borderRadius: '8px 0 0 8px',
            },
          },
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          backgroundColor: 'transparent !important',
          cursor: 'unset',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: colors.tertiary['600'],
          padding: '10px 20px 5px 20px',
          borderRadius: '4px',
          width: '235px',
        },
        arrow: {
          color: colors.tertiary['600'],
        },
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          padding: 0,
        },
      },
    },
    MuiAccordionDetails: {
      styleOverrides: {
        root: {
          padding: '0 0 10px 0',
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          borderRadius: '0 0 8px 8px',
          '& .MuiDataGrid-cell': {
            border: 'none !important',
            fontSize: '12px',
            fontWeight: '500',
            color: colors.primary['contrastText']
          },
          '& .MuiDataGrid-row:nth-of-type(odd)': {
            backgroundColor: colors.secondary[300],
          },
          '& .MuiDataGrid-row:nth-of-type(even)': {
            backgroundColor: colors.secondary['main'],
          },
          '& .custom-header': {
            color: colors.tertiary['100'],
            fontSize: '12px',
            fontWeight: '500',
            outline: 'none !important'
          },
          '& .MuiDataGrid-columnHeaders': {
            borderBottom: 'none !important',
          },
          '& .MuiDataGrid-cell:focus': {
            outline: 'none !important'
          },
          '& .MuiDataGrid-row': {
            borderRadius: '8px'
          }
        },
      },
    },
    MuiPagination: {
      styleOverrides: {
        root: {
          margin: '20px 0',
          '& .MuiPaginationItem-root': {
            fontSize: '16px',
            fontWeight: '600',
            color: colors.primary['contrastText'],
            padding: '13px'
          },
        }}
    },
  };
};

export default components;
