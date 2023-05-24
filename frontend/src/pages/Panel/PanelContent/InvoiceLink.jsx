import React from 'react';
import style from './InvoiceLink.module.scss';
import Button from '../../../components/elements/Button';

export default function InvoiceLink() {
  return (
    <div className={style.container}>
      <div className={style.paymentLink}>
        <span className={style.topText}>
          Create invoice link
        </span>
        <Button title="Create" style={{ backgroundColor: '#65B567', color: 'white' }} />
      </div>
      <div className={style.createText}>
        Here you can create a invoice link and share it with your customer.
        This can be used in case they
        didn&apos;t pay enough by using regular invoice tools.
        <span>
          How to create invoice link?
        </span>
      </div>
    </div>
  );
}
