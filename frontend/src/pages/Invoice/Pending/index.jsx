import React from 'react';
import QRCode from 'qrcode.react';
import { IoMdCopy } from 'react-icons/io';
import { toast } from 'react-toastify';
import CompletedImg from '../../../media/png/check-mark.png';
import styles from './index.module.scss';
import TipTextBox from '../Tip';

export default function Pending({ data, timer }) {
  const notify = () => toast('Address copied to clipboard', {
    icon: <img src={CompletedImg} alt="Address copied" />,
  });

  const dataForTipTextBox = {
    title:
  <span className={styles.important}>
    Important!
  </span>,
    text:
  <div className={styles.textImportant}>
    This wallet address is for
    <span>&nbsp;one transaction only. </span>
    For the next payment,
    you will need to request a new invoice Send exactly
    <span>
      &nbsp;
      {data.amount}
      &nbsp;
      {data.coin_code}
      &nbsp;
      (
      {data.network_name}
      )
      &nbsp;
    </span>
    to the address. Check that the wallet address is correct before sending the transaction.,
  </div>,
  };

  return (
    <div className={styles.qrContainer}>
      <div className={styles.qrWrapper}>
        {data?.address && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <QRCode value={data?.address} className={styles.qrCode} />
          <div className={styles.timerBox}>
            {timer}
          </div>
        </div>
        ) }
        <div className={styles.qrAddress} style={{ wordWrap: 'break-word' }}>
          <div>
            <div className={styles.addressDescription} style={{ opacity: 1 }}>
              Amount to transfer
              <br />
              {' '}
              <div className={styles.addressTitle} style={{ marginTop: 8, marginBottom: 10 }}>
                <span id="amount">
                  {`${data?.amount || ''} ${data?.coin_code || ''}(${data?.network_name || ''}) `}
                </span>
              </div>
            </div>
          </div>
          <div className={styles.addressDescription} style={{ opacity: 1, wordWrap: 'break-word' }}>
            Address for this transaction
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
        <TipTextBox data={dataForTipTextBox} />
      </div>
    </div>
  );
}
