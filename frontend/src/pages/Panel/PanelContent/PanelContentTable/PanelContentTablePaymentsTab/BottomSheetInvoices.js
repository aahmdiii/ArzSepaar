import React from "react";
import MenuClose from "../../../../../media/svg/close-menu.svg";
import styles from "./BottomSheetInvoices.module.scss";

export default function BottomSheetInvoices({ item, setItem }) {
  return (
    <div className={styles.bottomSheetShadow} onClick={() => setItem()}>
      <div className={styles.bottomSheetContainer}>
        <div className={styles.bottomSheetHeader}>
          <div className={styles.bottomSheetHeaderTitle}>Payment {item.reference}</div>
          <MenuClose className={styles.topMenuClose} />
        </div>
        <div className={styles.bottomSheetBody}>
          <table className={styles.invoicesBottomSheetTable}>
            <tbody>
              <tr>
                <td className={styles.invoicesBottomSheetTitle}>Original Price</td>
                <td className={styles.invoicesBottomSheetValue}>{item.amount + " " + item.currency}</td>
              </tr>
              <tr>
                <td className={styles.invoicesBottomSheetTitle}>Amount sent</td>
                <td className={styles.invoicesBottomSheetValue}>{(item.payment_amount || "") + " " + (item.payment_currency || "-")}</td>
              </tr>
              <tr>
                <td className={styles.invoicesBottomSheetTitle}>Amount received</td>
                <td className={styles.invoicesBottomSheetValue}>{(item.payment_outcome_amount || "") + " " + (item.payment_currency || "-")}</td>
              </tr>
              <tr>
                <td className={styles.invoicesBottomSheetTitle}>Status</td>
                <td className={`${styles.invoicesBottomSheetValue} ${item.status}`}>{item.status}</td>
              </tr>
              <tr>
                <td className={styles.invoicesBottomSheetTitle}>Created at</td>
                <td className={styles.invoicesBottomSheetValue}>{item.created_at?.substring(0, 10) + ", " + item.created_at?.substring(11, 16)}</td>
              </tr>
              <tr>
                <td className={styles.invoicesBottomSheetTitle}>Last updated at</td>
                <td className={styles.invoicesBottomSheetValue}>{item.modified_at?.substring(0, 10) + ", " + item.modified_at?.substring(11, 16)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
