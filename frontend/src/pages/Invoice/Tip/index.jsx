import React from 'react';
import styles from './index.module.scss';

export default function TipTextBox({ data }) {
  return (
    <div className={styles.boxTitle} style={{ marginTop: 20 }}>
      <h2>{data.title}</h2>
      <span>
        {data.text}
      </span>
    </div>
  );
}
