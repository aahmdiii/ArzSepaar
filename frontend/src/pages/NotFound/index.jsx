import React from 'react';
import { Box, Button } from '@mui/material';
import styles from './index.module.scss';
import ErrorSVG from '../../media/svg/error_img.svg';

export default function NotFound({ messageError, statusError }) {
  return (
    <Box className={styles.container}>
      <img src={ErrorSVG} width={200} height={300} alt="error" />
      <div className={styles.font24b}>
        {messageError}
      </div>
      <div className={styles.font16m}>
        Error
        {statusError}
      </div>
      {(statusError === 403 || statusError === '500') && (
        <Button
          variant="contained"
          color="greenBtn"
          href={`${process.env.REACT_APP_AUTH}login/`}
        >
          Go to login page
        </Button>
      )}
    </Box>
  );
}
