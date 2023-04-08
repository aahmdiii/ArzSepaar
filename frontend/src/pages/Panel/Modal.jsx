import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import styles from './Modal.module.scss';

export default function Modal(props) {
  return (
    <>
      <div className={styles.backDrop} onClick={() => props.setIsOpen(false)} />
      <div className={styles.wrapper}>
        <div
          className={styles.modal}
          style={{ maxWidth: props.maxWidth || null, minWidth: props.minWidth }}
        >
          <FontAwesomeIcon
            className={styles.closeBtn}
            icon={faXmark} onClick={() => props.setIsOpen(false)}
          />
          {props.children}
        </div>
      </div>
    </>
  );
}
