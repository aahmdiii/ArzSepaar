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
      >
        <Box p={2}>
          <Button variant="outlined">
            <Link
              href={`${import.meta.env.VITE_APP_AUTH}setup/`}
              underline="none"
            >
              Two Factor Authentication
            </Link>
          </Button>
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default TwoFactorAuthentication;
