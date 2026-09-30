import { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { MainContainer } from '@new-arzsepaar/theme-ui';
import Skeleton from '@mui/material/Skeleton';

const SkeletonCard: FC = () => {
  return (
    <MainContainer>
      <Box
        paddingX={2}
        paddingY={2}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Box display="flex" flexDirection="column" alignItems="flex-start">
          <Typography color="primary" variant="xLarge">
            <Skeleton />
          </Typography>
          <Button
            disableRipple
            variant="text"
            size="small"
            sx={{ display: 'block', textAlign: 'start' }}
          >
            <Skeleton />
          </Button>
        </Box>
        <Box display="flex" gap={2} alignItems="center">
          <Skeleton />
          <Skeleton />
        </Box>
      </Box>
    </MainContainer>
  );
};

export default SkeletonCard;
