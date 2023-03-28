import React from "react";
import styles from "./Successful.module.scss";

export default function Successful() {
  return (
    <div className={styles.container}>
      <span className={styles.success}>
        Success! Your transaction was successful and has been sent to seller
      </span>
      <span className={styles.canClose}>
        You can close this window
      </span>
      <div className={styles.separator}/>
      <div className={styles.nextPayment}>
        <div>
          <span className={styles.walletAddress}>
          This wallet address is for
        </span>
          <span className={styles.transaction}> one transaction only.</span>
        </div>
        <span className={styles.walletAddress}>
          For the next payment, you will need to request a new invoice.
        </span>
      </div>
    </div>
  );
}
