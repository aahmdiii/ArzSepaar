import React from 'react';
import PropTypes from 'prop-types';
import { Box, Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import Description from '../../components/Description';

export default function InvoiceLink({ setOpen }) {
  const { t } = useTranslation();
  return (
    <Box width="100%">
      <Box display="flex" justifyContent="space-between" flexWrap="wrap" padding="20px 20px 0 20px">
        <Typography variant="xLarge" color="grayText.primary">
          {t('invoiceTools.createInvoiceLink')}
        </Typography>
        <Button sx={{ display: { xs: 'none', lg: 'flex', md: 'flex' } }} variant="contained" color="greenBtn" size="small" onClick={() => setOpen(true)}>
          {t('global.create')}
        </Button>
      </Box>
      <Box padding="0 20px 20px 20px" width="85%">
        <Description
          explain={t('invoiceTools.createInvoiceLinkExolain')}
          help={t('invoiceTools.HowCreateInvoiceLink')}
        >
          <Button
            sx={{
              display: {
                xs: 'flex',
                lg: 'none',
                md: 'none',
              },
            }}
            variant="contained"
            size="small"
            onClick={() => setOpen(true)}
          >
            {t('global.create')}
          </Button>
        </Description>
      </Box>
    </Box>
  );
}

InvoiceLink.propTypes = {
  setOpen: PropTypes.func,
};

InvoiceLink.defaultProps = {
  setOpen: () => { },
};
