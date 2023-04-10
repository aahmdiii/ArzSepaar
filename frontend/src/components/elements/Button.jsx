import React from 'react';
import styles from './Button.module.scss';

export default function Button({
  title, fill = false, onClick, style,
}) {
  return (
    <button type="button" className={`${styles.button} ${fill ? styles.buttonFillColor : ''}`} style={style} onClick={onClick}>
      <div className={styles.title}>{title}</div>
    </button>
  );
}
