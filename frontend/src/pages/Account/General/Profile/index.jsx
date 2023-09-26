import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Skeleton,
  Typography,
} from '@mui/material';

export default function Profile({
  title,
  text,
  ModalOpenHandler,
  data,
  id,
  loading,
}) {
  const { t } = useTranslation();
  let profileData = data;
  let edit = `${t('global.edit')}`;
  if (data === undefined || data === '' || data === ' ' || data === 'undefined undefined') {
    profileData = <Typography variant="xLarge" color="grayText.primary" sx={{ opacity: '0.2' }}>{t('account.noData')}</Typography>;
  }
  if (profileData !== data) {
    edit = `${t('account.add')}`;
  }
  return (
    <Box display="flex" flexDirection="column">
      <Typography variant="largeBold" color="grayText.primary">
        {title}
      </Typography>
      <Typography variant="smallMedium" color="grayText.secondary" sx={{ marginTop: '7px', opacity: '0.6' }}>{text}</Typography>
      <Box flexWrap="wrap" sx={{ wordWrap: 'break-word' }}>
        <Typography variant="xLarge" sx={{ textAlign: 'left', letterSpacing: '0', marginBottom: '11px' }} color="primary.main">
          {loading ? <Skeleton variant="text" animation="wave" /> : profileData}
        </Typography>
      </Box>
      <Box>
        <Button
          variant="text"
          size="small"
          onClick={ModalOpenHandler}
          id={id}
        >
          {edit}
        </Button>
      </Box>
    </Box>
  );
}
