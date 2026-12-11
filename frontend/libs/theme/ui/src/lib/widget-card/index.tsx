import React from 'react';
import { FC } from 'react';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { IWidgetCardProp } from './model';
import SvgIcon from '@mui/material/SvgIcon';
import Question from '@new-arzsepaar/assets/svg/question.svg';
import Tooltip from '@mui/material/Tooltip';

const WidgetCard: FC<IWidgetCardProp> = ({ children, title, tooltipText }) => {
  return (
    <Card variant="outlined" sx={{ height: '100%', width: '100%' }}>
      <Box
        padding="20px"
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Typography
          color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['200']}
          variant="smallMedium"
        >
          {title}
        </Typography>
        {tooltipText && (
          <Tooltip
            sx={{ padding: '10px' }}
            title={
              <Typography
                variant="xxSmallMedium"
                color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['main']}
              >
                {tooltipText}
              </Typography>
            }
            arrow
          >
            <SvgIcon sx={{ width: '20px', height: '20px' }}>
              <Question />
            </SvgIcon>
          </Tooltip>
        )}
      </Box>
      <Divider />
      <Box padding="1.3rem">{children}</Box>
    </Card>
  );
};
export default WidgetCard;
