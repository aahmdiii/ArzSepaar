import React, {FC} from 'react';
import MainContainer from '../main-container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {IZionBaseCardProp} from './model';
import {ZionColor} from '@mui/material/styles/createPalette';
import Button from '@mui/material/Button';
import {useTranslation} from 'react-i18next';
import Divider from '@mui/material/Divider';

const ZionBaseCard: FC<IZionBaseCardProp> = ({
  title,
  labelButton,
  description,
  moreDescription,
  children,
  isImage,
}) => {
  const WithImage = () => {
    return (
      <Button sx={{marginTop: 0}} variant="contained" size="small">
        <Typography variant="smallMedium">{labelButton}</Typography>
      </Button>
    );
  };
  const {t} = useTranslation();
  return (
    <MainContainer>
      <Box display="flex" paddingX="20px" paddingY="15px">
        <Box>
          <Box display="flex" justifyContent="space-between">
            <Box>
              <Typography
                variant="xLarge"
                color={(theme) => (theme.palette.primary as ZionColor)['dark']}
              >
                {title && t(title)}
              </Typography>
            </Box>
          </Box>
          <Box
            lineHeight="22px"
            flexWrap="wrap"
            // width="95%"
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
        <Box>{isImage && WithImage()}</Box>
      </Box>
      <Divider variant="fullWidth" />
      <Box  paddingX="20px" paddingY="15px">
        {children}
      </Box>
    </MainContainer>
  );
};

ZionBaseCard.displayName = 'ZionBaseCard';
export default ZionBaseCard;
