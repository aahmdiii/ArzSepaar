import { FC } from 'react';
import { ZionBaseCard } from '@new-zion/theme-ui';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';

const TwoFactorAuthentication: FC = () => {
  return (
    <Box mb={2}>
      <ZionBaseCard
        title="Two factor authentication"
        description="This option will make your account more secure"
        isLine={false}
        opacity="0.6"
      >
        <Box padding="5px 20px 20px 20px">
          <Button variant="outlined" sx={{ marginTop: '0' }}>
            <Link href={`${import.meta.env.VITE_AUTH}setup/`} underline="none">
              Two Factor Authentication
            </Link>
          </Button>
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default TwoFactorAuthentication;
