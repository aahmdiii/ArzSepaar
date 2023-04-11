import React from 'react';
import styles from './index.module.scss';

export default function NotFound() {
  return (
    <div className={styles.container}>
      <img src={require('../../media/svg/error_img.svg').default} width={200} height={300} alt="error" />
      <div className={styles.font24b}>
        This page doesn&apos;t exist
      </div>
      <div className={styles.font16m}>
        Error 404
      </div>
    </div>
  );
}
