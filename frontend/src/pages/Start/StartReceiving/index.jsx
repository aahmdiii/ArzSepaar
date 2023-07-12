import React from 'react';
import { Button } from '@mui/material';
import styles from './index.module.scss';

export default function StartReceiving() {
  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <div className={styles.title}>
          How to start receiving payments
        </div>
        <div className={styles.text}>
          Use our documentation to integrate Zion into your website
        </div>
      </div>
      <div className={styles.bottom}>
        <div className={styles.text}>
          API documentation
        </div>
        <div className={styles.buttons}>
          <Button variant="text" disabled>
            Download
          </Button>
          <Button variant="contained" color="greenBtn" disabled>
            See documentation
          </Button>
        </div>
      </div>
    </div>
  );
}
