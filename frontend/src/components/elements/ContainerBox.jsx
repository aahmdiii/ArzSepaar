import React from 'react';
import styles from './ContainerBox.module.scss';

export default function ContainerBox(props) {
  const {
    title, subTitle, subTitleLink, subTitleLinkText, children, id,
  } = props;

  return (
    <div className={styles.containerBoxWrapper} id={id || 'noId'}>
      <div className={styles.title}>
        {title}
      </div>
      <div className={styles.description}>
        {subTitle}
        {' '}
        {subTitleLink && (
          <a className={styles.links} id={subTitleLink} href={subTitleLink}>
            {subTitleLinkText}
          </a>
        )}
      </div>
      {children}
    </div>
  );
}
