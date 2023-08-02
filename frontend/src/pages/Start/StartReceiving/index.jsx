import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@mui/material';
import styles from './index.module.scss';

export default function StartReceiving() {
  const { t } = useTranslation();
  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <div className={styles.title}>
          {t('start.HowToStart')}
        </div>
        <div className={styles.text}>
          {t('start.UseOurDocumentation')}
        </div>
      </div>
      <div className={styles.bottom}>
        <div className={styles.text}>
          {t('start.APIDocumentation')}
        </div>
        <div className={styles.buttons}>
          <Button variant="text" disabled>
            {t('start.Download')}
          </Button>
          <Button variant="contained" color="greenBtn" disabled>
            {t('start.SeeDocumentation')}
          </Button>
        </div>
      </div>
    </div>
  );
}
