import React, { FC } from 'react';
import MainContainer from '../main-container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { IZionBaseCardProp } from './model';
import { ZionColor } from '@mui/material/styles/createPalette';
import Button from '@mui/material/Button';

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
      <Button sx={{ marginTop: 0 }} variant="contained" size="small">
        <Typography variant="smallMedium">{labelButton}</Typography>
      </Button>
    );
  };

  return (
    <MainContainer>
      <Box display="flex">
        <Box>
          <Box display="flex" justifyContent="space-between">
            <Box>
              <Typography
                variant="xLarge"
                color={(theme) => (theme.palette.primary as ZionColor)['dark']}
              >
                {title}
              </Typography>
            </Box>
          </Box>
          <Box
            lineHeight="22px"
            flexWrap="wrap"
            width="95%"
            marginBottom="15px"
          >
            <Typography
              variant="smallMedium"
              color={(theme) =>
                (theme.palette.primary as ZionColor)['contrastText']
              }
            >
              {description}
              <Typography
                variant="smallSemiBold"
                color={(theme) => (theme.palette.success as ZionColor)['400']}
              >
                &nbsp;
                {moreDescription}
              </Typography>
            </Typography>
          </Box>
        </Box>
        <Box>{isImage && WithImage()}</Box>
      </Box>
      {children}
    </MainContainer>
  );
};

ZionBaseCard.displayName = 'ZionBaseCard';
export default ZionBaseCard;
