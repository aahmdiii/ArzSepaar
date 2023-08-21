import React from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import { Button, Drawer, useMediaQuery } from '@mui/material';
import { ReactComponent as IconClose } from '../../media/svg/close-menu.svg';
import styles
  from '../../pages/Panel/PanelContent/PanelContentTable/TablePaymentsTab/TransactionInfo/index.module.scss';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  borderRadius: '7px',
  lineHeight: 2,
  boxShadow: 24,
  width: '35%',
  py: 3,
  px: 4,
  color: '#1e293b',
  fontSize: 12,
};

export default function BasicModal({
  open, handleClose, data, headerTitle,
}) {
  const isMobile = useMediaQuery('(max-width:600px)');
  return (
    <div>
      {!isMobile ? (
        <Modal
          open={open}
          onClose={handleClose}
          disableAutoFocus
        >
          <Box sx={style}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className={styles.title}>
                {headerTitle}
                &nbsp;
              </div>
              <div>
                <button type="button" onClick={handleClose}>
                  <IconClose />
                </button>
              </div>
            </div>
            <table>
              {data.map((item) => (
                <tr className={styles.items}>
                  <td className={`${styles.itemTitle} ${styles.font12Sb}`}>{item.title}</td>
                  <td style={{ wordBreak: 'break-all' }}>
                    {item.value ? item.value.toString() : '-'}
                  </td>
                </tr>
              ))}
            </table>
          </Box>
        </Modal>
      ) : (
        <Drawer
          open={open}
          onClose={handleClose}
          anchor="bottom"
          PaperProps={{
            sx: {
              height: '70%',
            },
          }}
        >
          <div className={styles.tableContent} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className={styles.title}>
              {headerTitle}
              &nbsp;
            </div>
            <Button onClick={handleClose}>
              <IconClose />
            </Button>
          </div>
          <div className={styles.tableContent}>
            {data.map((item) => (
              <div className={styles.items}>
                <div className={`${styles.itemTitle} ${styles.font12Sb}`}>{item.title}</div>
                <div className={styles.itemValue}>
                  {item.value ? item.value : '-'}
                </div>
              </div>
            ))}
          </div>
        </Drawer>
      )}
    </div>
  );
}

BasicModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  data: PropTypes.arrayOf(PropTypes.shape({
    title: PropTypes.string.isRequired,
    value: PropTypes.node.isRequired,
  })).isRequired,
  headerTitle: PropTypes.string.isRequired,
};
