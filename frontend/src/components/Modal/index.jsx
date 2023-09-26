import React from 'react';
import PropTypes from 'prop-types';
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
  type,
}) {
  return (
    <Modal
      open={open}
      onClose={handleClose}
      disableRestoreFocus
      BackdropProps={{ style: { backgroundColor: '#1e293b', opacity: '40%' } }}
    >
      <Box sx={style} className={className}>
        <div>
          <div
            className={(type === 'hedgeFund' || type === 'referral') ? styles.hedgeFund : styles.modal}
            style={{ maxWidth: maxWidth || null, minWidth }}
          >
            <FontAwesomeIcon
              className={styles.closeBtn}
              icon={faXmark}
              onClick={() => setModalOpen(false)}
              id="close"
            />
            {children}
          </div>
        </div>
      </Box>
    </Modal>
  );
}

Modals.propTypes = {
  setModalOpen: PropTypes.func.isRequired,
  open: PropTypes.func.isRequired,
  maxWidth: PropTypes.string.isRequired,
  minWidth: PropTypes.string.isRequired,
  children: PropTypes.oneOfType([PropTypes.any]).isRequired,
  handleClose: PropTypes.func.isRequired,
  className: PropTypes.oneOfType([PropTypes.any]).isRequired,
};

Modal.defaultProp = {
  children: null,
  className: '',
};
