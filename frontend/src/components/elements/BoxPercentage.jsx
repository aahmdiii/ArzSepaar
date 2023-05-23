import React from 'react';
import styles from './BoxPercentage.module.scss';

export default function BoxPercentage({ percent, color }) {
  return (
    <div className={styles.container}>
      <div className={styles.progressBarFill} style={{ width: `${percent}%`, backgroundColor: color }}> </div>
    </div>
  );
}
