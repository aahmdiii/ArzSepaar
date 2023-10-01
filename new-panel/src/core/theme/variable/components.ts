import colors from "@/core/theme/variable/colors";
import {Theme} from "@mui/material";

const components = (theme: Theme) => {
    return {
        MuiTextField: {
            styleOverrides: {
                root: {
                    width: '100%',
                    '& .MuiInputBase-input': {
                        padding: '10px',
                        backgroundColor: colors.secondary["100"],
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
                    props: {variant: 'filled'},
                    style: {
                        '& .MuiInputBase-input': {
                            paddingTop: 25,
                        },
                    },
                },
                {
                    props: {variant: 'filled', disabled: true},
                    style: {
                        '& .Mui-disabled:before': {
                            borderBottom: 'none!important',
                        },
                        '& .Mui-disabled': {
                            backgroundColor: 'unset!important',
                            color: `${colors.tertiary["300"]}!important`,
                            fontWeight: '600!important',
                            fontSize: '14px!important',
                        },
                        '& .MuiInputBase-input': {
                            paddingTop: 25,
                            backgroundColor: `${colors.secondary["100"]}!important`,
                            color: `${colors.tertiary["200"]}!important`,
                            '-webkit-text-fill-color': 'unset!important',
                            fontWeight: '600!important',
                        },
                    },
                },
                {
                    props: {variant: 'outlined', multiline: true},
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
                    props: {variant: 'contained', size: 'large'},
                    style: {
                        backgroundColor: colors.success["50"],
                        padding: '10px 40px',
                        color: colors.secondary.main,
                    },
                },
                {
                    props: {variant: 'contained', size: 'small'},
                    style: {
                        backgroundColor: colors.success["50"],
                        padding: '10px 25px',
                        color: colors.secondary.main,
                    },
                },
                {
                    props: {variant: 'outlined', size: 'small'},
                    style: {
                        padding: '0 10px',
                    },
                },
                {
                    props: {variant: 'text', size: 'small'},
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
                    props: {variant: 'text', disabled: true},
                    style: {
                        color: `${colors.success["50"]}!important`,
                    },
                },
                {
                    props: {variant: 'contained', disabled: true},
                    style: {
                        color: `${colors.secondary.main}!important`,
                        backgroundColor: `${colors.success["50"]}!important`,
                    },
                },
                {
                    props: {variant: 'outlined', disabled: true},
                    style: {
                        color: `${colors.success["50"]}!important`,
                        borderColor: `${colors.success["50"]}!important`,
                    },
                },
                {
                    props: {variant: 'outlined', colorText: 'black'},
                    style: {
                        color: colors.tertiary["100"],
                    },
                },
                {
                    props: {variant: 'text', colorText: 'black'},
                    style: {
                        color: colors.primary.text,
                        padding: 0,
                    },
                },
                {
                    props: {variant: 'text', colorText: 'green'},
                    style: {
                        color: colors.success["50"],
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
                    color: colors.tertiary["100"],
                },
            },
        },
        MuiCheckbox: {
            styleOverrides: {
                root: {
                    color: colors.secondary["100"],
                },
            },
            variants: [
                {
                    props: {variant: 'transparent'},
                    style: {
                        color: colors.secondary["800"],
                        backgroundColor: colors.secondary["200"],
                        width: 24,
                        height: 26,
                        padding: 1,
                        border: '1px solid',
                        borderRadius: 7,
                        borderColor: colors.secondary["800"],
                        '&.Mui-checked': {
                            color: colors.secondary.main,
                            backgroundColor: colors.secondary.main,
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
                        backgroundColor: colors.secondary["300"],
                    },
                    '& td': {
                        border: 0,
                        color: colors.primary.text,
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
                        backgroundColor: colors.secondary.main,
                        border: 0,
                        color: colors.tertiary["100"],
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
                        color: colors.tertiary["200"],
                        transitionProperty: 'color',
                        transitionDuration: '100ms',
                    },
                },
            },
        },
        MuiSkeleton: {
            variants: [
                {
                    props: {variant: 'text', animation: 'wave'},
                    style: {
                        width: '100px',
                        height: '30px',
                    },
                },
                {
                    props: {variant: 'text', animation: 'wave', width: 'large'},
                    style: {
                        width: '100px',
                        height: '70px',
                    },
                },
            ],
        },
    }
}

export default components