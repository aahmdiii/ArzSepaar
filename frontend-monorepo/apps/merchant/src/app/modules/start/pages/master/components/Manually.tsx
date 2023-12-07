import { ZionBaseCard } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { StartButton } from '@merchant/app/modules/start/core/style/master';

const Manually = () => {
  return (
    <ZionBaseCard
      title="Or integrate Zion manually"
      description="Use our documentation to integrate Zion into your website"
    >
      <Box
        display={'flex'}
        alignItems={'center'}
        justifyContent={'space-between'}
        padding={'20px'}
      >
        <Typography>API documentation</Typography>
        <Box>
          <a href={import.meta.env.VITE_SWAGGER}>
            <Button
              sx={{ background: '#09BA69 !important' }}
              variant={'contained'}
            >
              See documentation
            </Button>
          </a>
        </Box>
      </Box>
    </ZionBaseCard>
  );
};

export default Manually;
