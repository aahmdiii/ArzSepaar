import React, {
  useEffect,
  useState,
  useReducer,
} from 'react';
import { useSelector } from 'react-redux';
import 'react-datepicker/dist/react-datepicker.css';
import CompletedImg from '../../../../../media/png/check-mark.png';
import CanceledImg from '../../../../../media/png/uncheck-mark.png';
import PendingImg from '../../../../../media/png/pending-mark.png';
import { ReactComponent as ArrowRightOutline } from '../../../../../media/svg/arrow-circle-right-outline.svg';
import {
  getCurrencies,
  getInvoices,
  getWithdrawals,
  getInvoicesSupport,
} from '../../../../../apis';
import {
  COIN_STATUS, FEE_PAID_BY_USER_KEY,
  FIXED_RATE_KEY,
  TransactionTableHead,
} from '../../../../../configs/consts';
import Modal from '../../../Modal';
import Table from './Table';
import TransactionInfo from './TransactionInfo';
import BottomSheetInvoices from './BottomSheetInvoices';
import styles from './index.module.scss';
import TransactionSearch from './TransactionSearch';
import InvoiceToolSearch from './InvoiceToolSearch';
import InvoiceLinkMobile from './InvoiceLinkMobile';

const perPage = 7;
const tableHeadMobile = [{ item: 'Amount' }, { item: 'Status' }, { item: 'Date' }];
const Counter = { item: 1 };

function PanelContentTablePaymentsDetail({ items, supportItems, typePanel }) {
  const [isModal, setModal] = useState(false);
  const [TransactionId, setTransactionId] = useState('0');
  const showDetails = (item) => {
    setTransactionId(item);
    setModal(true);
  };

  return (
    <div className={styles.desktopTableContainer}>
      <Table
        invoices={items}
        supportInvoices={supportItems}
        showDetails={showDetails}
        typePanel={typePanel}
      />
      {isModal && (
        <Modal setIsOpen={setModal} minWidth={750}>
          <div>
            <TransactionInfo invoices={TransactionId} tableHead={TransactionTableHead} />
          </div>
        </Modal>
      )}
    </div>
  );
}

function PanelContentTablePaymentsDetailMobile({ setItem, items }) {
  function headMobile(item) {
    if (item.item === 'Date') {
      return styles.wlp;
    }
    if (item.item === 'Status') {
      return styles.wmp;
    }
    return styles.wl;
  }
  function statusImage(i) {
    if (i.status === 'Completed') {
      return CompletedImg;
    }
    if (i.status === 'Expired') {
      return CanceledImg;
    }
    return PendingImg;
  }
  return (
    <div className={styles.mobileTableContainer}>
      <div className={styles.tabsWrapper}>
        {tableHeadMobile.map((item) => (
          <div
            className={`${styles.tableHead} ${headMobile(item)}`}
            style={{ textAlign: item.item === 'Status' ? 'center' : 'left' }}
            key={item.item}
          >
            {item.item}
          </div>
        ))}
        <div className={styles.wm} />
      </div>
      <div className={styles.contentWrapper}>
        {items?.map((i) => {
          Counter.item += 1;
          return (
            <div className={`${styles.tableRow} ${Counter.item % 2 === 0 ? styles.darkBg : ''}`} key={Math.random()}>
              <div className={`${styles.rowItem} ${styles.wl}`}>
                {' '}
                {`${Number(i.amount)} $`}
              </div>
              <div style={{ padding: 0 }} className={`${styles.rowItem} ${styles.wmp} ${i.status}`}>
                <img
                  src={statusImage(i)}
                  alt="horse"
                  className={styles.completedImg}
                  style={{ margin: 'auto' }}
                />
              </div>
              <div className={`${styles.rowItem} ${styles.wlp}`}>{i.created_at.substring(0, 10)}</div>
              <div className={`${styles.rowItem} ${styles.wm} ${styles.section}`}>
                <button type="button" onClick={() => setItem(i)}>
                  <ArrowRightOutline />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function PanelContentTablePaymentsTab({
  setPages, page, setPage, tabs, typePanel, stateType,
}) {
  const [item, setItem] = useState();
  const [items, setItems] = useState();
  const [supportItems, setSupportItems] = useState();
  const [currencies, setCurrencies] = useState();
  const [count, setCount] = useState();
  const { defaultShop } = useSelector((state) => state.app);

  const getCurrenciesData = () => {
    getCurrencies().then((res) => {
      const coins = res.results.map((prev) => ({ ...prev, value: prev.name }));
      coins.unshift({ id: 0, value: 'All currencies', code: null });
      setCurrencies(coins);
    });
  };
  const reducer = (state, action) => {
    if (action.field === '') {
      return {};
    } return { ...state, [action.field]: action.value };
  };
  const [filterSearch, dispatch] = useReducer(reducer, {});
  useEffect(() => {
    getCurrenciesData();
  }, []);
  const getData = () => {
    if (tabs === 'Withdrawals') {
      getWithdrawals(
        defaultShop.id,
        perPage,
        page,
      ).then((res) => {
        setPages(Math.ceil(res.count / perPage));
        setItems(res.results);
      });
    } else if (tabs === 'Invoice links' || tabs === 'Transactions') {
      getInvoices(
        defaultShop.id,
        perPage,
        page,
        COIN_STATUS[filterSearch.status],
        currencies?.find((i) => i.value === filterSearch.payment__currency)?.id,
        filterSearch.payment__address,
        filterSearch.reference,
        filterSearch.payment__transactions__transaction_hash,
        FIXED_RATE_KEY[filterSearch.payment__fixed_rate],
        FEE_PAID_BY_USER_KEY[filterSearch.payment__fee_paid_by_user],
        filterSearch.order_id,
      ).then((res) => {
        setPages(Math.ceil(res.count / perPage));
        setItems(res.results);
        setCount(res.count);
      });
    }
  };
  const getDataSupport = () => {
    getInvoicesSupport(
      defaultShop.id,
      perPage,
      page,
    ).then((res) => {
      setPages(Math.ceil(res.count / perPage));
      setSupportItems(res.results);
    });
  };
  useEffect(() => {
    getData();
  }, [page, tabs]);
  useEffect(() => {
    getDataSupport();
  }, [page, tabs]);
  useEffect(() => {
    if (page === 1 && typePanel === 'mainPanel') getData();
    else if (page === 1 && typePanel === 'support') getDataSupport();
    else setPage(1);
  }, [defaultShop]);

  function search() {
    if (stateType === 'Transactions') {
      return (
        <>
          <TransactionSearch
            getData={getData}
            filterSearch={filterSearch}
            dispatch={dispatch}
            currencies={currencies}
            defaultShop={defaultShop}
            count={count}
          />
          <PanelContentTablePaymentsDetailMobile
            items={items}
            supportItems={supportItems}
            setItem={setItem}
            defaultShop={defaultShop}
          />
        </>
      );
    }
    return (
      <>
        <InvoiceToolSearch
          getData={getData}
          filterSearch={filterSearch}
          dispatch={dispatch}
          defaultShop={defaultShop}
          count={count}
        />
        <InvoiceLinkMobile items={items} setItem={setItem} />
      </>
    );
  }

  return (
    <>
      {search()}
      <PanelContentTablePaymentsDetail
        items={items}
        defaultShop={defaultShop}
        typePanel={typePanel}
        supportItems={supportItems}
      />

      {item && <BottomSheetInvoices item={item} setItem={setItem} />}
    </>
  );
}
