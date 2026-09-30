import {CSSProperties} from 'react';


declare module '@mui/material/styles/createPalette' {
  export interface ArzSepaarColor {
    main: string;
    50?: string;
    100?: string;
    200?: string;
    300?: string;
    400?: string;
    500?: string;
    600?: string;
    700?: string;
    800?: string;
    900?: string;
    contrastText?: string;
    dark?: string;
  }

  interface CustomPalette {
    secondary: Partial<ArzSepaarColor>;
    tertiary: Partial<ArzSepaarColor>;
    success: Partial<ArzSepaarColor>;
    error: Partial<ArzSepaarColor>;
  }

  interface Palette extends CustomPalette {}

  interface PaletteOptions extends CustomPalette {}
}

declare module '@mui/material/styles' {

    interface TypographyVariants {
        darkText: CSSProperties;
        xxxSmall: CSSProperties;
        xxxSmallSemiBold: CSSProperties;
        xxSmallSemiBold: CSSProperties;
        xxSmallBold: CSSProperties;
        xxSmallMedium: CSSProperties;
        xSmallDarkText: CSSProperties;
        smallDarkText: CSSProperties;
        small: CSSProperties;
        smallSemiBold: CSSProperties;
        smallBold: CSSProperties;
        smallMedium: CSSProperties;
        smallMediumSemiBold: CSSProperties;
        smallMediumBold: CSSProperties;
        xMedium: CSSProperties;
        medium: CSSProperties;
        mediumSemiBold: CSSProperties;
        mediumBold: CSSProperties;
        large: CSSProperties;
        largeMedium: CSSProperties;
        largeBold: CSSProperties;
        xLarge: CSSProperties;
        xLargeMedium: CSSProperties;
        xxLargeMedium: CSSProperties;
        xxLarge: CSSProperties;
        xxxLarge: CSSProperties;
        subtitle: CSSProperties;
        regular: CSSProperties;
        regularBold: CSSProperties;
        h1: CSSProperties;
        h2: CSSProperties;

    }

    interface TypographyVariantsOptions {
        darkText?: CSSProperties;
        xxxSmall?: CSSProperties;
        xxxSmallSemiBold?: CSSProperties;
        xxSmallSemiBold?: CSSProperties;
        xxSmallBold?: CSSProperties;
        xxSmallMedium?: CSSProperties;
        xSmallDarkText?: CSSProperties;
        smallDarkText?: CSSProperties;
        small?: CSSProperties;
        smallSemiBold?: CSSProperties;
        smallBold?: CSSProperties;
        smallMedium?: CSSProperties;
        smallMediumSemiBold?: CSSProperties;
        smallMediumBold?: CSSProperties;
        xMedium?: CSSProperties;
        medium?: CSSProperties;
        mediumSemiBold?: CSSProperties;
        mediumBold?: CSSProperties;
        large?: CSSProperties;
        largeMedium?: CSSProperties;
        largeBold?: CSSProperties;
        xLarge?: CSSProperties;
        xLargeMedium?: CSSProperties;
        xxLargeMedium?: CSSProperties;
        xxLarge?: CSSProperties;
        xxxLarge?: CSSProperties;
        subtitle?: CSSProperties;
        regular?: CSSProperties;
        regularBold?: CSSProperties;
        h1?: CSSProperties;
        h2?: CSSProperties;
        body1?: CSSProperties
        body2?: CSSProperties
    }

    interface BreakpointOverrides {
        xs: true,
        sm: true,
        md: true,
        lg: true,
        xl: true,
        xxl: true
    }
}


declare module '@mui/material/Typography' {
    interface TypographyPropsVariantOverrides {
        darkText: true;
        xxxSmall: true;
        xxxSmallSemiBold: true;
        xxSmallSemiBold: true;
        xxSmallBold: true;
        xxSmallMedium: true;
        xSmallDarkText: true;
        smallDarkText: true;
        small: true;
        smallSemiBold: true;
        smallBold: true;
        smallMedium: true;
        smallMediumSemiBold: true;
        smallMediumBold: true;
        xMedium: true;
        medium: true;
        mediumSemiBold: true;
        mediumBold: true;
        large: true;
        largeMedium: true;
        largeBold: true;
        xLarge: true;
        xLargeMedium: true;
        xxLargeMedium: true;
        xxLarge: true;
        xxxLarge: true;
        subtitle: true;
        regular: true;
        regularBold: true;
        h1: true;
        h2: true;
        h3: false
        h4: false
        h5: false
        h6: false
        subtitle1: false
        subtitle2: false
        body1: true
        body2: true
        button: false
        caption: false
        overline: false
    }
}

declare module '@mui/material/Button' {
    interface ButtonPropsColorOverrides {
        secondary: true;
        tertiary: true;
        success: true;
        error: true;
    }
}
