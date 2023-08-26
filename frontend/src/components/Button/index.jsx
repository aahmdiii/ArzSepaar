import React from 'react';
import { CircularProgress, Typography } from '@mui/material';
import styles from './index.module.scss';

export default function Button({
  title,
  smallTitle,
  fill = false,
  onClick,
  style,
  children,
  loading,
}) {
  return (
    <button type="button" className={`${styles.button} ${fill ? styles.buttonFillColor : ''}`} style={style} onClick={onClick}>
      {title && (
        <div className={styles.title}>
          {
            loading
              ? <CircularProgress color="inherit" size={25} />
              : <Typography>{title}</Typography>
          }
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
