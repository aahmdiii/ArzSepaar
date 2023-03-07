import React from "react";
import MenuClose from "../../media/svg/close-menu.svg";

const BottomSheetInvoices = ({ item, setItem, body }) => {
  return (
    <div className="bottom-sheet-shadow" onClick={() => setItem()}>
      <div className="bottom-sheet-container">
        <div className="bottom-sheet-header">
          <div className="bottom-sheet-header-title">Payment {item.reference}</div>
          <MenuClose className="top-menu-close" />
        </div>
        <div className="bottom-sheet-body">
          <table className="invoices-bottom-sheet-table">
            <tbody>
              <tr>
                <td className="invoices-bottom-sheet-title">Original Price</td>
                <td className="invoices-bottom-sheet-value">{item.amount + " " + item.currency}</td>
              </tr>
              <tr>
                <td className="invoices-bottom-sheet-title">Amount sent</td>
                <td className="invoices-bottom-sheet-value">{(item.payment_amount || "") + " " + (item.payment_currency || "-")}</td>
              </tr>
              <tr>
                <td className="invoices-bottom-sheet-title">Amount received</td>
                <td className="invoices-bottom-sheet-value">{(item.payment_outcome_amount || "") + " " + (item.payment_currency || "-")}</td>
              </tr>
              <tr>
                <td className="invoices-bottom-sheet-title">Status</td>
                <td className={`invoices-bottom-sheet-value ${item.status}`}>{item.status}</td>
              </tr>
              <tr>
                <td className="invoices-bottom-sheet-title">Created at</td>
                <td className="invoices-bottom-sheet-value">{item.created_at?.substring(0, 10) + ", " + item.created_at?.substring(10, 5)}</td>
              </tr>
              <tr>
                <td className="invoices-bottom-sheet-title">Last updated at</td>
                <td className="invoices-bottom-sheet-value">{item.modified_at?.substring(0, 10) + ", " + item.modified_at?.substring(10, 5)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BottomSheetInvoices;
