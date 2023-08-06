import React from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.min.css';
import Button from '../../../../components/Button';
import Modal from '../../../Panel/Modal';
import styles from './index.module.scss';

export default function AlertPopup({
  setIsOpen, title, description, confirm, cancel, open,
}) {
  const { t } = useTranslation();
  return (
    <div>
      <Modal setModalOpen={setIsOpen} open={open} handleClose={() => setIsOpen(false)}>
        <div>
          <div className={styles.title}>{title}</div>
          <div className={styles.description}>{description}</div>

          <div className={styles.wrapper}>
            {confirm && <Button fill title={t('setting.yes')} style={{ marginTop: 20 }} onClick={confirm} />}
            {cancel && <Button fill title={t('setting.no')} style={{ marginTop: 20 }} onClick={() => setIsOpen(false)} />}
          </div>
        </div>
      </Modal>
      <ToastContainer hideProgressBar closeButton={false} />
    </div>
  );
}

AlertPopup.propTypes = {
  setIsOpen: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  confirm: PropTypes.func.isRequired,
  cancel: PropTypes.func.isRequired,
  open: PropTypes.func.isRequired,
};

AlertPopup.dafulatProp = {
  setIsOpen: () => {},
};
