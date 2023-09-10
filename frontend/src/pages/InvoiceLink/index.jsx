import React from 'react';
import PropTypes from 'prop-types';
import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import style from './index.module.scss';

export default function InvoiceLink({ setOpen }) {
  const { t } = useTranslation();
  return (
    <div className={style.container}>
      <div className={style.paymentLink}>
        <span className={style.topText}>
          {t('invoiceTools.createInvoiceLink')}
        </span>
        <div className={style.createButton}>
          <Button variant="contained" color="greenBtn" size="small" onClick={() => setOpen(true)}>
            {t('global.create')}
          </Button>
        </div>
      </div>
      <div className={style.createText}>
        {t('invoiceTools.createInvoiceLinkExolain')}
        <span>
          &nbsp;
          {t('invoiceTools.HowCreateInvoiceLink')}
        </span>
        <div className={style.buttonMobile}>
          <Button variant="contained" size="small" onClick={() => setOpen(true)}>
            {t('global.create')}
          </Button>
        </div>
      </div>
    </div>
  );
}

InvoiceLink.propTypes = {
  setOpen: PropTypes.func,
};

InvoiceLink.defaultProps = {
  setOpen: () => { },
};
