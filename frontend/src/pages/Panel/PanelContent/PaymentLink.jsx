import React from 'react';
import style from './PaymentLink.module.scss';
import Button from '../../../components/elements/Button';

export default function PaymentLink() {
  return (
    <div className={style.container}>
      <div className={style.paymentLink}>
        <span className={style.topText}>
          Create payment link
        </span>
        <Button title="Create" style={{ backgroundColor: '#65B567', color: 'white' }} />
      </div>
      <div className={style.createText}>
        Here you can create a payment link and share it with your customer.
        This can be used in case they
        didn&apos;t pay enough by using regular payment tools.
        <span>
          How to create payment link?
        </span>
      </div>
    </div>
  );
}
