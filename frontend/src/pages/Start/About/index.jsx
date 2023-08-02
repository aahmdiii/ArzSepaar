import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@mui/material';
import styles from './index.module.scss';

export default function About() {
  const { t } = useTranslation();
  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <div className={styles.title}>
          {t('start.LearnMore')}
        </div>
      </div>
      <div className={styles.bottom}>
        <div className={styles.videoWrapper}>
          <iframe
            width="100%"
            height="256"
            src="https://www.youtube.com/embed/LSyJUHNySZo"
            title="YouTube video player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            style={{ borderRadius: '8px' }}
            frameBorder={0}
          />
        </div>
        <div className={styles.textWrapper}>
          <span className={styles.text}>
            {t('start.WhenCanIStart')}
          </span>
          <span className={styles.text}>
            {t('start.IAlreadyUseAnotherCrypto')}
          </span>
          <span className={styles.text}>
            {t('start.IsZionSecure')}
          </span>
          <span className={styles.text}>
            {t('start.WhenCanIWithdraw')}
          </span>
          <div>
            <Button variant="outlined" size="small" disabled>
              {t('start.MoreQuestions')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
