import Button from '@mui/material/Button';
import ErrorIcon from '@new-arzsepaar/assets/svg/error_img.svg?url';
import React, { useEffect, useState } from 'react';
import { ErrorContainer } from '@checkout/app/modules/errors/core/styled';
import Typography from '@mui/material/Typography';
import { useLocation } from 'react-router-dom';

type Error = {
  messageError: string;
  statusError: number;
};
const initialError = {
  messageError: 'This page dosen\'t exit',
  statusError: 404,
};
const ErrorsPage = () => {
  const location = useLocation();
  const [error, setError] = useState<Error>(initialError);
  useEffect(() => {
    if (location.state) {
      setError({
        messageError: location.state.messageError,
        statusError: location.state.statusError,
      });
    }
  }, [location]);
  return (
    <ErrorContainer>
      <img src={ErrorIcon} width={200} height={300} alt="error" />
      <Typography variant={'xLarge'} mt={'40px'} textAlign={'center'}>
        {error.messageError}
      </Typography>
      <Typography variant={'mediumSemiBold'} mt={'10px'} color={'tertiary.100'}>
        Error
        {error.statusError}
      </Typography>
      {(error.statusError === 403 || error.statusError === 500) && (
        <Button variant="contained">Go to login page</Button>
      )}
    </ErrorContainer>
  );
};

export default ErrorsPage;
