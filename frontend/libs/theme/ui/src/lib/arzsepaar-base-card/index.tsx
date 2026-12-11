import React, { FC } from 'react';
import MainContainer from '../main-container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { IArzSepaarBaseCardProp } from './model';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';

export interface IWithButton {
  callBack: (() => void) | undefined;
  label?: string;
  isLoading?: boolean;
  disable?:boolean;
}

export const WithButton: FC<IWithButton> = ({ callBack, label, isLoading, disable }) => {
  return (
    <Button
      sx={{ marginTop: 0, whiteSpace: 'nowrap' }}
      variant="contained"
      size="large"
      disabled={disable}
      onClick={callBack}
    >
      {isLoading ? (
        <CircularProgress color="inherit" size={25} />
      ) : (
        <Typography variant="smallMedium">{label}</Typography>
      )}
    </Button>
  );
};

const ArzSepaarBaseCard: FC<IArzSepaarBaseCardProp> = ({
  title,
  labelButton,
  description,
  moreDescription,
  children,
  callBack,
  titleSize,
  isLine = true,
  isLoading,
  opacity,
  disable = false
}) => {
  const { t } = useTranslation();
  return (
    <MainContainer>
      <Box
        display="flex"
        paddingX="20px"
        paddingY="15px"
        justifyContent="space-between"
        flexWrap={{ xs: 'wrap', lg: 'nowrap' }}
      >
        <Box>
          <Box display="flex" justifyContent="space-between">
            <Box>
              <Typography
                variant={titleSize ? titleSize : 'xLarge'}
                // @ts-ignore
                color={(theme) =>
                  (theme.palette.primary as ArzSepaarColor)['contrastText']
                }
              >
                {title && t(title)}
              </Typography>
            </Box>
          </Box>
          <Box
            lineHeight="22px"
            flexWrap="wrap"
            marginBottom="5px"
            marginRight="50px"
          >
            {description && (
              <Typography
                variant="smallMedium"
                color={(theme) =>
                  (theme.palette.primary as ArzSepaarColor)['contrastText']
                }
                sx={{ opacity: opacity ? opacity : '' }}
              >
                {description && t(description)}
                <Typography
                  variant="smallSemiBold"
                  color={(theme) =>
                    (theme.palette.success as ArzSepaarColor)['main']
                  }
                >
                  &nbsp;
                  {moreDescription}
                </Typography>
              </Typography>
            )}
          </Box>
        </Box>
        <Box>
          {labelButton && (
            <WithButton
              label={labelButton}
              callBack={callBack}
              isLoading={isLoading}
              disable={disable}
            />
          )}
        </Box>
      </Box>
      {isLine ? <Divider variant="fullWidth" /> : ''}
      <Box>{children}</Box>
    </MainContainer>
  );
};

ArzSepaarBaseCard.displayName = 'ArzSepaarBaseCard';
export default ArzSepaarBaseCard;
