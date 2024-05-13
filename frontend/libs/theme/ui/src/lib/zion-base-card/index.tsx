import React, { FC } from 'react';
import MainContainer from '../main-container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { IZionBaseCardProp } from './model';
import { ZionColor } from '@mui/material/styles/createPalette';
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

const ZionBaseCard: FC<IZionBaseCardProp> = ({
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
  disable = false,
  withoutBorderBottom  = false
}) => {
  const { t } = useTranslation();
  return (
    <MainContainer withoutBorderBottom={withoutBorderBottom}>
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
                  (theme.palette.primary as ZionColor)['contrastText']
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
                  (theme.palette.primary as ZionColor)['contrastText']
                }
                sx={{ opacity: opacity ? opacity : '' }}
              >
                {description && t(description)}
                <Typography
                  variant="smallSemiBold"
                  color={(theme) =>
                    (theme.palette.success as ZionColor)['main']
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

ZionBaseCard.displayName = 'ZionBaseCard';
export default ZionBaseCard;
