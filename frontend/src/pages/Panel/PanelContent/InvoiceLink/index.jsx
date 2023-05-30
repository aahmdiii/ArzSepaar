import React from 'react';
import { ToastContainer } from 'react-toastify';
import style from './index.module.scss';
import Button from '../../../../components/elements/Button';

export default function InvoiceLink({ setOpen }) {
  return (
    <div className={style.container}>
      <ToastContainer hideProgressBar closeButton={false} />
      <div className={style.paymentLink}>
        <span className={style.topText}>
          Create invoice link
        </span>
        <div className={style.createButton}>
          <Button onClick={() => setOpen(true)} title="Create" style={{ backgroundColor: '#65B567', color: 'white' }} />
        </div>
      </div>
      <div className={style.createText}>
        Here you can create a invoice link and share it with your customer.
        This can be used in case they
        didn&apos;t pay enough by using regular invoice tools.
        <span>
          &nbsp;How to create invoice link?
        </span>
        <div className={style.buttonMobile}>
          <Button onClick={() => setOpen(true)} title="Create" style={{ backgroundColor: '#65B567', color: 'white' }} />
        </div>
      </div>
    </div>
  );
}
