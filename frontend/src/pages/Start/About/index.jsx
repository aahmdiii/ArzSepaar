import React from 'react';
import { Button } from '@mui/material';
import styles from './index.module.scss';

export default function About() {
  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <div className={styles.title}>
          Learn more about ZION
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
            When can I start receiving payments?
          </span>
          <span className={styles.text}>
            I already use another crypto acquiring. Why should I switch to Zion?
          </span>
          <span className={styles.text}>
            Is Zion secure?
          </span>
          <span className={styles.text}>
            When can I withdraw my money?
          </span>
          <div>
            <Button variant="outlined" size="small" disabled>
              More questions
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
