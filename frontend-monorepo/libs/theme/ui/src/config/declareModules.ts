import {CSSProperties} from 'react';


declare module '@mui/material/styles/createPalette' {
  export interface CustomColor {
    main: string;
    dark?: string;
    contrastText?: string;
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
  }

  interface CustomPalette {
    secondary: Partial<CustomColor>;
    tertiary: Partial<CustomColor>;
    success: Partial<CustomColor>;
    error: Partial<CustomColor>;
  }

  interface Palette extends CustomPalette {}

  interface PaletteOptions extends CustomPalette {}
}

declare module '@mui/material/styles' {
  interface CheckboxVariants {
    transparent: CSSProperties
  }

  interface CheckboxVariantsOptions {
    transparent?: CSSProperties
  }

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
        h3: CSSProperties;
        h4: CSSProperties;
        h5: CSSProperties;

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
        h3?: CSSProperties;
        h4?: CSSProperties;
        h5?: CSSProperties;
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
        h5: true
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

declare module '@mui/material/Checkbox' {
  interface CheckboxPropsVariantOverrides {
      transparent: true
  }
}
