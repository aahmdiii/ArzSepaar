import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import Modal from '@mui/material/Modal';
import { Box } from '@mui/material';
import styles from './index.module.scss';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  borderRadius: '7px',
  boxShadow: 24,
  fontSize: 14,
};

export default function Modals({
  setModalOpen,
  open,
  maxWidth,
  minWidth,
  children,
  handleClose,
  className,
}) {
  return (
    <Modal
      open={open}
      onClose={handleClose}
      BackdropProps={{ style: { backgroundColor: '#1e293b', opacity: '40%' } }}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
    >
      <Box sx={style} className={className}>
        <div>
          <div
            className={styles.modal}
            style={{ maxWidth: maxWidth || null, minWidth }}
          >
            <FontAwesomeIcon
              className={styles.closeBtn}
              icon={faXmark}
              onClick={() => setModalOpen(false)}
            />
            {children}
          </div>
        </div>
      </Box>
    </Modal>
  );
}
