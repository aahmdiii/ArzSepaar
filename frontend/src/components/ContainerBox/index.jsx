import React from 'react';
import styles from './index.module.scss';

export default function ContainerBox(props) {
  const {
    title, subTitle, subTitleLink, subTitleLinkText, children, id, className, style,
  } = props;

  return (
    <div className={`${styles.containerBoxWrapper} ${className}`} style={style} id={id || 'noId'}>
      <div className={styles.title}>
        {title}
      </div>
      <div className={styles.description}>
        {subTitle}
        {' '}
        {subTitleLink && (
          <span className={styles.links} id={subTitleLink}>
            {subTitleLinkText}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
