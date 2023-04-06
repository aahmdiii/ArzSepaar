import React from 'react';
import styles from './ContainerBox.module.scss';

export default function ContainerBox(props) {
  return (
    <div className={styles.containerBoxWrapper} id={props.id || 'noId'}>
      <div className={styles.title}>
        {props.title}
      </div>
      <div className={styles.description}>
        {props.subTitle}
      </div>
      {props.children}
    </div>
  );
}
