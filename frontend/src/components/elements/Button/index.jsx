import React from 'react';
import styles from './index.module.scss';

export default function Button({
  title, smallTitle, fill = false, onClick, style, children,
}) {
  return (
    <button type="button" className={`${styles.button} ${fill ? styles.buttonFillColor : ''}`} style={style} onClick={onClick}>
      {title && (
        <div className={styles.title}>
          {title}
          {children}
        </div>
      )}
      {smallTitle && (
        <div className={styles.smallTitle}>
          {smallTitle}
          {children}
        </div>
      )}
    </button>
  );
}
