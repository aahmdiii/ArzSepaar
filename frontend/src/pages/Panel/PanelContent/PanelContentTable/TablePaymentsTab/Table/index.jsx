import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { debounce } from 'lodash';
import styles from './index.module.scss';
import EyeSVG from '../../../../../../media/svg/eye.svg';
import CompletedImg from '../../../../../../media/png/check-mark.png';
import InCompletedImg from '../../../../../../media/png/uncheck-mark.png';
import { ReactComponent as Copy } from '../../../../../../media/svg/copyMini.svg';

const items = [
  {
    id: 0, title: 'Reference', value: 'reference', extraValue: '',
  },
  {
    id: 2, title: 'Original Price', value: 'amount', extraValue: 'currency',
  },
  {
    id: 3, title: 'Amount sent', value: 'payment_amount', extraValue: 'payment_currency',
  },
  {
    id: 3, title: 'Amount received', value: 'payment_outcome_amount', extraValue: 'payment_currency',
  },
  {
    id: 4, title: 'Status', value: 'status', extraValue: '',
  },
  {
    id: 5, title: 'Created at', value: 'created_at', extraValue: '',
  },
  {
    id: 6, title: 'Last updated at', value: 'modified_at', extraValue: '',
  },
  {
    id: 7, title: 'Actions', value: '', extraValue: '',
  },
];

const paymentItems = [
  {
    id: 0, title: 'Reference', value: 'reference', extraValue: '',
  },
  {
    id: 2, title: 'Order Id', value: 'order_id', extraValue: '',
  },
  {
    id: 3, title: 'Amount', value: 'amount', extraValue: 'currency',
  },
  // {
  //   id: 4, title: 'Currency', value: 'currency',
  // },
  {
    id: 4, title: 'Invoice URL', value: 'id', extraValue: 'https://zion.ae/payment/?id=',
  },
  {
    id: 5, title: 'Created at', value: 'created_at', extraValue: '',
  },
  {
    id: 6, title: 'Actions', value: '', extraValue: '',
  },
];

const itemsSupport = [
  {
    id: 0, title: 'ID', value: 'id', extraValue: '',
  },
  {
    id: 1, title: 'Status', value: 'status', extraValue: '',
  },
  {
    id: 2, title: 'Amount', value: 'amount', extraValue: 'currency',
  },
  {
    id: 3, title: 'Description', value: 'description', extraValue: '',
  },
  {
    id: 4, title: 'Currency', value: 'currency', extraValue: '',
  },
  {
    id: 5, title: 'Reference', value: 'reference', extraValue: '',
  },
  {
    id: 6, title: 'Created at', value: 'created_at', extraValue: '',
  },
  {
    id: 7, title: 'Last updated at', value: 'modified_at', extraValue: '',
  },
  {
    id: 8, title: 'Payment address', value: 'payment_address', extraValue: '',
  },
  {
    id: 9, title: 'Payment currency', value: 'payment_currency', extraValue: '',
  },
  {
    id: 10, title: 'Amount sent', value: 'payment_amount', extraValue: 'payment_currency',
  },
  {
    id: 11, title: 'Payment received amount', value: 'payment_received_amount', extraValue: '',
  },
  {
    id: 12, title: 'Amount received', value: 'payment_outcome_amount', extraValue: 'payment_currency',
  },
  {
    id: 13, title: 'Payment fixed rate', value: 'payment_fixed_rate', extraValue: '',
  },
  {
    id: 14, title: 'Payment fee paid by user', value: 'payment_fee_paid_by_user', extraValue: '',
  },
  {
    id: 15, title: 'Payment rate', value: 'payment_rate', extraValue: '',
  },
  {
    id: 16, title: 'Deposit hash', value: 'deposit_hash', extraValue: '',
  },
  {
    id: 17, title: 'Deposited at', value: 'deposited_at', extraValue: '',
  },
];

export default function Table({
  invoices,
  showDetails,
  supportInvoices,
  typePanel,
}) {
  const [invoicesDetails, setInvoicesDetails] = useState();
  const [invoicesItems, setInvoicesItems] = useState([]);
  const notify = (title = '', status = true) => toast(title, {
    icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
  });

  const copyToClipboard = useCallback(
    debounce(
      (text, message) => {
        navigator.clipboard.writeText(text);
        notify(`${message} copied to clipboard`);
      },
      10000,
      { leading: true, trailing: false, maxWait: 10000 },
    ),
    [],
  );

  useEffect(() => {
    if (typePanel === 'support') {
      setInvoicesItems(itemsSupport);
      setInvoicesDetails(supportInvoices);
    }

    if (typePanel === 'mainPanel') {
      setInvoicesItems(items);
      setInvoicesDetails(invoices);
    }

    if (typePanel !== 'mainPanel' && typePanel !== 'support') {
      setInvoicesItems(paymentItems);
      setInvoicesDetails(invoices);
    }
  });
  function record(item, invoice) {
    if (item.title !== 'Actions') {
      if (invoice[item.value]) {
        if (item.value === 'created_at' || item.value === 'modified_at') {
          if (invoice[item.value]) {
            return `${invoice[item.value]?.substring(0, 10)}, ${invoice[item.value]?.substring(11, 16)}`;
          }
          return '';
        }
        if (item.value === 'id') {
          return (
            <div className={styles.url}>
              <button
                className={styles.btn}
                type="button"
                onClick={() => copyToClipboard(
                  `${item.extraValue}${invoice[item.value]}`,
                  'Invoice Url',
                )}
              >
                <div>
                  {item.extraValue}
                  {invoice[item.value]}
                </div>
                <Copy className={styles.copy} />
              </button>
            </div>
          );
        }
        return `${invoice[item.value]} ${invoice[item.extraValue] || ''}` || '';
      }
      return '-';
    }
    return (
      <button type="button" className={styles.details} onClick={() => showDetails(invoice)}>
        <img style={{ opacity: '.5' }} src={EyeSVG} width={25} height={20} alt="details" />
      </button>
    );
  }
  return (
    <div className={styles.tableRowContainer}>
      <table>
        <thead>
          <tr>
            {invoicesItems?.map((ele) => (
              <th key={Math.random()}>{ele.title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {invoicesDetails?.map((invoice) => (
            <tr key={Math.random()}>
              {invoicesItems.map((item) => (
                <td key={Math.random()} className={styles[invoice[item.value]]}>
                  {record(item, invoice)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
