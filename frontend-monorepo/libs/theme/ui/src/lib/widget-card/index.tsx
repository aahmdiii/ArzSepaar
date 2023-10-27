import React from 'react';
import { FC } from 'react';
import { ZionColor } from '@mui/material/styles/createPalette';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { IWidgetCardProp } from './model';

const WithImage = (image: string) => {
  return (
    <Box width="20px" height="20px">
      <img src={image} alt="?" />
    </Box>
  );
};
const WidgetCard: FC<IWidgetCardProp> = ({ children, title, image }) => {
  return (
    <Card variant="outlined" sx={{ height: '100%', width: '100%' }}>
      <Box
        padding="20px"
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Typography
          color={(theme) => (theme.palette.tertiary as ZionColor)['200']}
          variant="small"
        >
          {title}
        </Typography>
        {image && WithImage(image)}
      </Box>
      <Divider />
      <Box padding="1.3rem">{children}</Box>
    </Card>
  );
};
export default WidgetCard;
