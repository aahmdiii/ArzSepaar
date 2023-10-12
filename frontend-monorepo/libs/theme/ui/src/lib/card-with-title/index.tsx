import React, { FC } from 'react';
import { MainContainer } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ICardWithTitleProp } from './model';
import { ZionColor } from '@mui/material/styles/createPalette';
import Button from '@mui/material/Button';

const CardWithTitle: FC<ICardWithTitleProp> = ({
  title,
  label,
  explain,
  helper,
  children,
  isImage,
}) => {
  const WithImage = () => {
    return (
      <Button sx={{ marginTop: 0 }} variant="contained" size="small">
        <Typography variant="smallMedium">{label}</Typography>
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
                color={(theme) =>
                  (theme.palette.primary as ZionColor)['dark']
                }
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
              {explain}
              <Typography
                variant="smallSemiBold"
                color={(theme) => (theme.palette.success as ZionColor)['400']}
              >
                &nbsp;
                {helper}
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

export default CardWithTitle;
