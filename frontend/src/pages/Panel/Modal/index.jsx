import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import styles from './index.module.scss';

export default function Modal(props) {
  const {
    className, setIsOpen, maxWidth, minWidth, children,
  } = props;

  return (
    <div className={className}>
      <input type="button" className={styles.backDrop} onClick={() => setIsOpen(false)} />
      <div className={styles.wrapper}>
        <div
          className={styles.modal}
          style={{ maxWidth: maxWidth || null, minWidth }}
        >
          <FontAwesomeIcon
            className={styles.closeBtn}
            icon={faXmark}
            onClick={() => setIsOpen(false)}
          />
          {children}
        </div>
      </div>
    </div>
  );
}
