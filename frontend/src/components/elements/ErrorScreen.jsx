import React from 'react';
import { ErrorNumbers } from '../../configs/consts';
import ErrorSVG from '../../media/svg/error_img.svg';
import styles from './ErrorScreen.module.scss';

export default function ErrorScreen(props) {
  return (
    <div className={styles.errorScreenContainer}>
      <img src={ErrorSVG} width={200} height={300} alt="error" />
      <div className={styles.title}>
        {ErrorNumbers[props?.status]?.title || props?.title}
      </div>
      <div className={styles.description}>
        {ErrorNumbers[props?.status]?.subTitle || props?.subTitle}
      </div>
    </div>
  );
}
