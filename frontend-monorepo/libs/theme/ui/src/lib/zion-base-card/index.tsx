import React, {FC} from 'react';
import MainContainer from '../main-container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {IZionBaseCardProp} from './model';
import {ZionColor} from '@mui/material/styles/createPalette';
import Button from '@mui/material/Button';
import {useTranslation} from 'react-i18next';
import Divider from '@mui/material/Divider';

export interface IWithImage {
  callBack: (() => void) | undefined,
  label?: string
}

export const WithImage:FC<IWithImage> = ({ callBack, label }) => {
  return (
    <Button sx={{marginTop: 0}} variant="contained" size="large" onClick={callBack}>
      <Typography variant="smallMedium">{label}</Typography>
    </Button>
  );
};


const ZionBaseCard: FC<IZionBaseCardProp> = ({
  title,
  labelButton,
  description,
  moreDescription,
  children,
  isImage,
  callBack,
  titleSize,
}) => {
  const {t} = useTranslation();
  return (
    <MainContainer>
      <Box display="flex" paddingX="20px" paddingY="15px" justifyContent="space-between" flexWrap={{ xs: 'wrap', lg: 'nowrap' }}>
        <Box>
          <Box display="flex" justifyContent="space-between">
            <Box>
              <Typography
                variant={titleSize ? titleSize : 'xLarge'}
                color={(theme) => (theme.palette.primary as ZionColor)['contrastText']}
              >
                {title && t(title)}
              </Typography>
            </Box>
          </Box>
          <Box
            lineHeight="22px"
            flexWrap="wrap"
            marginBottom="5px"
          >
            {description && (
              <Typography
                variant="smallMedium"
                color={(theme) =>
                  (theme.palette.primary as ZionColor)['contrastText']
                }
              >
                {description && t(description)}
                <Typography
                  variant="smallSemiBold"
                  color={(theme) => (theme.palette.success as ZionColor)['400']}
                >
                  &nbsp;
                  {moreDescription}
                </Typography>
              </Typography>

            )}
          </Box>
        </Box>
        <Box>{isImage && <WithImage label={labelButton} callBack={callBack} />}</Box>
      </Box>
      <Divider variant="fullWidth" />
      <Box>
        {children}
      </Box>
    </MainContainer>
  );
};

ZionBaseCard.displayName = 'ZionBaseCard';
export default ZionBaseCard;
