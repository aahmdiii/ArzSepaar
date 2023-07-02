import React from 'react';
import styles from './index.module.scss';
import Button from '../../../components/elements/Button';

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
          <button className={styles.download} type="button">
            Download
          </button>
          <Button title="See documentation" style={{ color: '#FFFF', backgroundColor: '#65b567', opacity: 0.5 }} />
        </div>
      </div>
    </div>
  );
}
