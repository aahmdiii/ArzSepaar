import React from 'react';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import styles
  from '../../../pages/Panel/PanelContent/PanelContentTable/TablePaymentsTab/TransactionInfo/index.module.scss';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  borderRadius: '7px',
  lineHeight: 2,
  boxShadow: 24,
  p: 4,
  pr: 6,
  fontSize: 14,
};

export default function BasicModal({
  open, handleClose, data, headerTitle,
}) {
  return (
    <div>
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <table>
            <div className={styles.title}>
              {headerTitle}
                            &nbsp;
            </div>
            {data.map((item) => (
              <tr className={styles.items}>
                <td className={`${styles.itemTitle} ${styles.font12Sb}`}>{item.title}</td>
                <td>
                  {item.value}
                </td>
              </tr>
            ))}
          </table>
        </Box>
      </Modal>
    </div>
  );
}
