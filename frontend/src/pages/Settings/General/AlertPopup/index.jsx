import React from 'react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import 'react-toastify/dist/ReactToastify.min.css';
import Button from '../../../../components/Button';
import Modal from '../../../../components/Modal';

export default function AlertPopup({
  setIsOpen, title, description, confirm, cancel, open,
}) {
  const { t } = useTranslation();
  return (
    <Modal setModalOpen={setIsOpen} open={open} handleClose={() => setIsOpen(false)}>
      <Box display="flex" flexDirection="column">
        <Typography variant="xLarge" color="grayText.primary" mb="10px" textAlign="left">{title}</Typography>
        <Typography variant="smallMedium" color="grayText.secondary" mb="20px" textAlign="left" sx={{ opacity: '0.6' }}>{description}</Typography>
        <Box display="flex" justifyContent="space-around" alignItems="center">
          {confirm && <Button fill title={t('setting.yes')} style={{ marginTop: 20 }} onClick={confirm} />}
          {cancel && <Button fill title={t('setting.no')} style={{ marginTop: 20 }} onClick={() => setIsOpen(false)} />}
        </Box>
      </Box>
    </Modal>
  );
}
