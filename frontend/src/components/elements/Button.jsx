import React from 'react';
import styles from './Button.module.scss';

export default function Button({
  title, fill = false, onClick, style, children,
}) {
  let styleTitle = styles.title;
  if (title === 'Withdrawal' || title === 'Settings') {
    styleTitle = styles.titleButton;
  }
  return (
    <button type="button" className={`${styles.button} ${fill ? styles.buttonFillColor : ''}`} style={style} onClick={onClick}>
      <div className={styleTitle}>
        {title}
        {children}
      </div>
    </button>
  );
}
