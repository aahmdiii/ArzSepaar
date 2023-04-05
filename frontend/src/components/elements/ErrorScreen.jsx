import React from 'react';
import { ErrorNumbers } from '../../configs/consts';
import styles from './ErrorScreen.module.scss';

export default function ErrorScreen(props) {
  return (
    <div className={styles.errorScreenContainer}>
      <img src={require('../../media/svg/error_img.svg').default} width={200} height={300} alt="error" />
      <div className={styles.title}>
        {ErrorNumbers[props?.status]?.title || props?.title}
      </div>
      <div className={styles.description}>
        {ErrorNumbers[props?.status]?.subTitle || props?.subTitle}
      </div>
    </div>
  );
}
