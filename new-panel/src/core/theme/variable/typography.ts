import fontSize from "@/core/theme/variable/fontSize.ts";
import colors from "@/core/theme/variable/colors.ts";

const typography =
    {
        fontFamily: 'Montserrat, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif',
        fontSize: 14,
        darkText: {
            color: colors.primary.dark,
        },
        xxxSmall: {
            fontSize: fontSize.xxs,
            fontWeight: '500',
        },
        xxxSmallSemiBold: {
            fontSize: fontSize.xxs,
            fontWeight: '600',
        },
        xxSmallSemiBold: {
            fontSize: fontSize.xs,
            fontWeight: '600',
        },
        xxSmallBold: {
            fontSize: fontSize.xs,
            fontWeight: '700',
        },
        xxSmallMedium: {
            fontSize: fontSize.xs,
            fontWeight: '500',
        },
        xSmallDarkText: {
            fontSize: fontSize.xxs,
            fontWeight: 'bold',
        },
        smallDarkText: {
            fontSize: fontSize.xs,
            fontWeight: 'bold',
        },
        small: {
            fontSize: fontSize.sm,
            fontWeight: '400',
        },
        smallSemiBold: {
            fontSize: fontSize.sm,
            fontWeight: '600',
        },
        smallBold: {
            fontSize: fontSize.sm,
            fontWeight: '700',
        },
        smallMedium: {
            fontSize: fontSize.sm,
            fontWeight: '500',
        },
        smallMediumSemiBold: {
            fontSize: fontSize.sm,
            fontWeight: '600',
        },
        smallMediumBold: {
            fontSize: fontSize.sm,
            fontWeight: '700',
        },
        xMedium: {
            fontSize: fontSize.md,
            fontWeight: '400',
        },
        medium: {
            fontSize: fontSize.md,
            fontWeight: '500',
        },
        mediumSemiBold: {
            fontSize: fontSize.md,
            fontWeight: '600',
        },
        mediumBold: {
            fontSize: fontSize.md,
            fontWeight: '700',
        },
        large: {
            fontSize: fontSize.lg,
            fontWeight: '400',
        },
        largeMedium: {
            fontSize: fontSize.lg,
            fontWeight: '500',
        },
        largeBold: {
            fontSize: fontSize.lg,
            fontWeight: '700',
        },
        xLarge: {
            fontSize: fontSize.xl,
            fontWeight: '700',
        },
        xLargeMedium: {
            fontSize: fontSize.xl,
            fontWeight: '500',
        },
        xxLargeMedium: {
            fontSize: fontSize.xl,
            fontWeight: '900',
        },
        xxLarge: {
            fontSize: fontSize.h1,
            fontWeight: '400',
        },
        xxxLarge: {
            fontSize: fontSize.h1,
            fontWeight: '700',
        },
        subtitle: {fontSize: fontSize.subtitle},
        regular: {
            fontSize: fontSize.regular,
            fontWeight: '100',
        },
        regularBold: {
            fontSize: fontSize.regular,
            fontWeight: '700',
        },
        body1: {
            fontSize: fontSize.sm,
        },
        body2: {
            fontSize: fontSize.md,
            fontWeight: 600,
        },
        h1: {
            fontSize: fontSize.h1
        },
        h2: {
            fontSize: fontSize.h2
        },
    };

export default typography