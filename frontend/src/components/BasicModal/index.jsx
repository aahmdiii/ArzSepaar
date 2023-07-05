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
  p: 4,
  pr: 6,
  color: '#1e293b',
  fontSize: 12,
  fontFamily: 'Montserrat, -apple-system, BlinkMacSystemFont, \'Segoe UI\', \'Roboto\', \'Oxygen\', \'Ubuntu\', \'Cantarell\', \'Fira Sans\', \'Droid Sans\', \'Helvetica Neue\', sans-serif;',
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
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <Box sx={style}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className={styles.title}>
                {headerTitle}
                &nbsp;
              </div>
              <div>
                <Button onClick={handleClose}>
                  <IconClose />
                </Button>
              </div>
            </div>
            <table>
              {data.map((item) => (
                <tr className={styles.items}>
                  <td className={`${styles.itemTitle} ${styles.font12Sb}`}>{item.title}</td>
                  <td>
                    {item.value ? item.value : '-'}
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
          <table className={styles.tableContent}>
            {data.map((item) => (
              <tr className={styles.items}>
                <td className={`${styles.itemTitle} ${styles.font12Sb}`}>{item.title}</td>
                <td>
                  {item.value ? item.value : '-'}
                </td>
              </tr>
            ))}
          </table>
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
