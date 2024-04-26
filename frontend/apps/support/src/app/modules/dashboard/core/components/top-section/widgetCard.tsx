import { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {MainContainer, Separator} from '@new-zion/theme-ui';
import { ZionColor } from '@mui/material/styles/createPalette';
import { IWidget } from '@support/app/modules/dashboard/core/model';
import Skeleton from '@mui/material/Skeleton';

const WidgetCard: FC<IWidget> = ({ title, value, isLoading, percent }) => {
  return (
    <MainContainer>
      <Box padding="15px">
        <Box>
          <Typography
            color={(theme) => (theme.palette.primary as ZionColor)['dark']}
            variant="medium"
          >
            {title}
          </Typography>
        </Box>
        <Box margin="20px 0">
          <Typography
            color={(theme) =>
              (theme.palette.primary as ZionColor)['contrastText']
            }
            variant="xLargeMedium"
          >
            {isLoading ? <Skeleton /> : Separator(value)}
          </Typography>
        </Box>
        {percent && (
          <Box display="flex">
            <Box marginRight="8px">
              <Typography
                borderRadius="4px"
                sx={{
                  backgroundColor: (theme) =>
                    (theme.palette.success as ZionColor)['50'],
                }}
                padding="1px 3px"
                variant="xxSmallMedium"
                color={(theme) => (theme.palette.success as ZionColor)['800']}
              >
                {percent} %
              </Typography>
            </Box>
            <Typography
              color={(theme) => (theme.palette.tertiary as ZionColor)['200']}
              variant="smallMedium"
            >
              {' '}
              Since last month
            </Typography>
          </Box>
        )}
      </Box>
    </MainContainer>
  );
};

export default WidgetCard;
