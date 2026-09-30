import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';

const Manually = () => {
  return (
    <ArzSepaarBaseCard
      title="Or integrate ArzSepaar manually"
      description="Use our documentation to integrate ArzSepaar into your website"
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
    </ArzSepaarBaseCard>
  );
};

export default Manually;
