import React from 'react';
import QRCode from 'qrcode.react';
import { IoMdCopy } from 'react-icons/io';
import { toast } from 'react-toastify';
import CompletedImg from '../../media/png/check-mark.png';
import styles from './Pending.module.scss';

export default function Pending({ data }) {
  const notify = () => toast('Address copied to clipboard', {
    icon: <img src={CompletedImg} alt="Address copied" />,
  });
  return (
    <div className={styles.qrContainer}>
      <div className={styles.qrWrapper}>
        {data?.address && <QRCode value={data?.address} className={styles.qrCode} />}
        <div className={styles.qrAddress} style={{ wordWrap: 'break-word' }}>
          <div className={styles.addressTitle}>Payment address</div>
          <div>
            <div className={styles.addressDescription} style={{ opacity: 1 }}>
              This wallet address is for
              {' '}
              <span>one transaction only</span>
              .
            </div>
          </div>
          <div className={styles.addressDescription} style={{ opacity: 1, wordWrap: 'break-word' }}>
            For the next payment, you will need to request a new invoice.
          </div>
          <div className={styles.addressAndButton}>
            <div className={styles.addressSection}>
              <div className={styles.address} style={{ wordBreak: 'break-all' }}>
                {data?.address}
              </div>
            </div>
            <button
              className={styles.button}
              onClick={() => {
                navigator.clipboard.writeText(data?.address);
                notify();
              }}
              type="button"
            >
              <IoMdCopy size={25} />
              <div className={styles.buttonTitle}>Copy address</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
