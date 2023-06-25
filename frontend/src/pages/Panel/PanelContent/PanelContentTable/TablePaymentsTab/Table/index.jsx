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

export default function Table({
  invoices,
  showDetails,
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
    if (typePanel === 'mainPanel') {
      setInvoicesItems(items);
      setInvoicesDetails(invoices);
    }

    if (typePanel !== 'mainPanel') {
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
