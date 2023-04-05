import React from 'react';
import { ThreeDots } from 'react-loader-spinner';
import styles from './LoadingPage.module.scss';

export default function ActivityIndicator() {
  return (
    <div className={styles.container}>
      <ThreeDots
        height="80"
        width="80"
        radius="9"
        color="#4fa94d"
        ariaLabel="three-dots-loading"
        wrapperStyle={{}}
        wrapperClassName=""
        visible
      />
    </div>
  );
}
