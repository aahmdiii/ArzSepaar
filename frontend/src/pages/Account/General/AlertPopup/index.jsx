import React from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.min.css';
import Button from '../../../../components/elements/Button';
import Modal from '../../../Panel/Modal';
import styles from './index.module.scss';

export default function AlertPopup({
  setIsOpen, title, description, confirm, cancel, open,
}) {
  return (
    <div>
      <Modal setModalOpen={setIsOpen} open={open} handleClose={() => setIsOpen(false)}>
        <div>
          <div className={styles.title}>{title}</div>
          <div className={styles.description}>{description}</div>

          <div className={styles.wrapper}>
            {confirm && <Button fill title="Yes" style={{ marginTop: 20 }} onClick={confirm} />}
            {cancel && <Button fill title="No" style={{ marginTop: 20 }} onClick={() => setIsOpen(false)} />}
          </div>
        </div>
      </Modal>
      <ToastContainer hideProgressBar closeButton={false} />
    </div>
  );
}
