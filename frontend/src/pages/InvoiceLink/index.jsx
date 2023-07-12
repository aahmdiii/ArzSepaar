import React from 'react';
import PropTypes from 'prop-types';
import { ToastContainer } from 'react-toastify';
import { Button } from '@mui/material';
import style from './index.module.scss';

export default function InvoiceLink({ setOpen }) {
  return (
    <div className={style.container}>
      <ToastContainer hideProgressBar closeButton={false} />
      <div className={style.paymentLink}>
        <span className={style.topText}>
          Create invoice link
        </span>
        <div className={style.createButton}>
          <Button variant="contained" color="greenBtn" size="large" onClick={() => setOpen(true)}>
            Create
          </Button>
        </div>
      </div>
      <div className={style.createText}>
        Here you can create an invoice link and share it with your customer.
        This can be used in case they didn&apos;t pay enough by using regular invoice tools.
        <span>
          &nbsp;How to create an invoice link?
        </span>
        <div className={style.buttonMobile}>
          <Button variant="contained" size="large" onClick={() => setOpen(true)}>
            Create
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
  setOpen: () => {},
};
