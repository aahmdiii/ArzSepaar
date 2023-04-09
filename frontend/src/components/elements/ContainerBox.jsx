import React from 'react';
import styles from './ContainerBox.module.scss';

export default function ContainerBox(props) {
  const {
    title, subTitle, children, id,
  } = props;

  return (
    <div className={styles.containerBoxWrapper} id={id || 'noId'}>
      <div className={styles.title}>
        {title}
      </div>
      <div className={styles.description}>
        {subTitle}
      </div>
      {children}
    </div>
  );
}
