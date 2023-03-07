import { Capitalize } from "../../helpers/funcs";

const transactionDetails = [
  { id: 0, title: "Order id", value: "id" },
  { id: 1, title: "Order description", value: "description" },
  { id: 2, title: "Original price", value: "amount" },
  { id: 3, title: "Pay price", value: "payment_amount" },
  { id: 4, title: "Actually paid", value: "payment_received_amount" },
  { id: 5, title: "Currency rate", value: "payment_rate" },
  // { id: 6, title: "Actual exchange rate", value: "" },
  { id: 7, title: "Amount received", value: "payment_outcome_amount" },
  { id: 8, title: "Funds transfer date", value: "deposited_at" },
  { id: 9, title: "Type", value: "crypto2crypto" },
  { id: 10, title: "Status", value: "status" },
  { id: 11, title: "Created at", value: "created_at" },
  { id: 12, title: "Updated at", value: "modified_at" },
  { id: 13, title: "Payin address", value: "payment_address" },
  // { id: 14, title: "Payout address", value: "" },
  { id: 15, title: "Payin hash", value: "deposit_hash" },
  // { id: 16, title: "Payout hash", value: "" },
  { id: 17, title: "Fixed rate", value: "payment_fixed_rate" },
  { id: 18, title: "Fee paid by user", value: "payment_fee_paid_by_user" },
];
const TransactionInfo = ({ invoices }) => {
  return (
    <div className="transaction-info-container">
      <div className="title-style-1" style={{ marginBottom: 20 }}>
        Payment {invoices["reference"]}
      </div>
      {/* <div className="title-style-3">List of addresses for this transaction</div> */}
      <table>
        {transactionDetails.map((item) => (
          <tr className="items">
            <td className="item-title font-12-sb">{item.title}</td>
            <td className={`item-value font-12-m ${invoices[item.value]}`}>
              {invoices[item.value]
                ? `${
                    item.value === "payment_fixed_rate" || item.value === "payment_fee_paid_by_user"
                      ? Capitalize(invoices[item.value]?.toString()) || ""
                      : item.value === "created_at" || item.value === "modified_at" || item.value === "deposited_at"
                      ? invoices[item.value]
                        ? invoices[item.value]?.substring(0, 10) + ", " + invoices[item.value]?.substring(10, 5)
                        : ""
                      : invoices[item.value]?.toString() || ""
                  }  
            ${
              item?.value === "amount"
                ? invoices["currency"]
                : item.title === "Type"
                ? "crypto2crypto"
                : item.value === "payment_outcome_amount" || item.value === "payment_received_amount" || item.value === "payment_amount"
                ? invoices["payment_currency"] || ""
                : ""
            }`
                : "-"}
            </td>
          </tr>
        ))}
      </table>
    </div>
  );
};
export default TransactionInfo;
