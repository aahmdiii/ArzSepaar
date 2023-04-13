import React from 'react';
import styles from './index.module.scss';
import ErrorSVG from '../../media/svg/error_img.svg';

export default function NotFound() {
  return (
    <div className={styles.container}>
      <img src={ErrorSVG} width={200} height={300} alt="error" />
      <div className={styles.font24b}>
        This page doesn&apos;t exist
      </div>
      <div className={styles.font16m}>
        Error 404
      </div>
    </div>
  );
}
