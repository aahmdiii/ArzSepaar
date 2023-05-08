import React, { useRef, useEffect, useState } from 'react';
import DatePicker from 'react-datepicker';
import { useSelector } from 'react-redux';
import SearchBox from '../../../../../components/elements/SearchBox';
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
import DropDownMenu from '../../DropDownMenu';
import { COIN_STATUS, PAYMENTS_STATUS_OPTIONS, TransactionTableHead } from '../../../../../configs/consts';
import { ReactComponent as MoreDotsSvg } from '../../../../../media/svg/more-dots-icon.svg';
import Modal from '../../../Modal';
import Table from './Table';
import ExportFile from './ExportFile';
import TransactionInfo from './TransactionInfo';
import BottomSheetInvoices from './BottomSheetInvoices';
import styles from './index.module.scss';
import CalendarSVG from '../../../../../media/svg/calendar.svg';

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
  setPages, page, setPage, tabs, typePanel,
}) {
  const [item, setItem] = useState();
  const [items, setItems] = useState();
  const [supportItems, setSupportItems] = useState();
  const [openedExport, openExport] = useState(false);
  const [status, setStatus] = useState('All statuses');
  const [currency, setCurrency] = useState('All currencies');
  const [currencies, setCurrencies] = useState();
  const [walletAddress, setWalletAddress] = useState();
  const [startDate, setStartDate] = useState(null);
  const [startDateString, setStartDateString] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [endDateString, setEndDateString] = useState(null);
  const { defaultShop } = useSelector((state) => state.app);
  const refWrapper = useRef();

  const getCurrenciesData = () => {
    getCurrencies().then((res) => {
      const coins = res.results.map((prev) => ({ ...prev, value: prev.name }));
      coins.unshift({ id: 0, value: 'All currencies', code: null });
      setCurrencies(coins);
    });
  };
  const setDate = (dates) => {
    const [start, end] = dates;
    setStartDate(start);
    setEndDate(end);
    const startingDate = `${start?.getFullYear()}-${(`0${Number(start?.getMonth()) + 1}`).slice(-2)}-${(`0${start?.getDate()}`).slice(-2)}`;
    const endingDate = `${end?.getFullYear()}-${(`0${Number(end?.getMonth()) + 1}`).slice(-2)}-${(`0${end?.getDate()}`).slice(-2)}T23:59:58`;

    /* TODO: not sure if these are used anywhere, so maybe we can remove them */
    if (start) {
      setStartDateString(startingDate);
    } else {
      setStartDateString(endingDate);
    }
    if (end) {
      setEndDateString(endingDate);
    } else {
      setEndDateString(startingDate);
    }
  };

  useEffect(() => {
    getCurrenciesData();
  }, []);

  const getData = () => {
    if (tabs === 'Withdrawals') {
      getWithdrawals(
        defaultShop.id,
        perPage,
        page,
        COIN_STATUS[status],
        currencies?.find((i) => i.value === currency)?.value,
        walletAddress,
        startDateString,
        endDateString,
      ).then((res) => {
        setPages(Math.ceil(res.count / perPage));
        setItems(res.results);
      });
    } else if (tabs === 'Payments links') {
      getInvoices(
        defaultShop.id,
        perPage,
        page,
        COIN_STATUS[status],
        currencies?.find((i) => i.value === currency)?.id,
        walletAddress,
        startDateString,
        endDateString,
      ).then((res) => {
        setPages(Math.ceil(res.count / perPage));
        setItems(res.results);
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
  }, [page, status, currency, walletAddress, startDateString, endDateString, tabs]);
  useEffect(() => {
    getDataSupport();
  }, [page, status, currency, walletAddress, startDateString, endDateString, tabs]);
  useEffect(() => {
    if (page === 1 && typePanel === 'mainPanel') getData();
    else if (page === 1 && typePanel === 'support') getDataSupport();
    else setPage(1);
  }, [defaultShop]);

  useEffect(() => {
    const checkIfClickedOutside = (e) => {
      if (openedExport && refWrapper.current && !refWrapper.current.contains(e.target)) {
        openExport(false);
      }
    };
    document.addEventListener('mousedown', checkIfClickedOutside);
    return () => {
      document.removeEventListener('mousedown', checkIfClickedOutside);
    };
  }, [openedExport]);
  const [style, setStyle] = useState();
  const [filter, setFilter] = useState();
  useEffect(() => {
    setStyle(styles.disable);
    setFilter(styles.openFilter);
  }, []);
  return (
    <>
      <div className={styles.searchFilterWrapper}>
        <div className={style}>
          <div className={styles.searchBoxWrapper}>
            <SearchBox setWalletAddress={setWalletAddress} walletAddress={walletAddress} style={{ display: 'flex', flex: 1, marginRight: 15 }} />
            <div className={`${styles.tableOnly} ${styles.datePicker}`}>
              <DatePicker
                selected={startDate}
                onChange={setDate}
                startDate={startDate}
                endDate={endDate}
                selectsRange
                withPortal
                customInput={(
                  <img
                    src={CalendarSVG}
                    alt="calendar"
                    width={20}
                    height={20}
                  />
                )}
              />
              <button type="button" className={styles.moreIconWrapper} onClick={() => openExport((old) => !old)}>
                <MoreDotsSvg className={styles.moreIcon} />
              </button>
            </div>
          </div>
          <div className={styles.filterSection}>
            <div className={styles.filterWrapper}>
              <div className={styles.statusWrapper}>
                <DropDownMenu
                  itemsList={PAYMENTS_STATUS_OPTIONS}
                  selectedItem={status}
                  setSelectedItem={setStatus}
                />
              </div>
              <div className={styles.currencyTypeWrapper}>
                <DropDownMenu
                  itemsList={currencies}
                  selectedItem={currency}
                  setSelectedItem={setCurrency}
                />
              </div>
              <div className={styles.datePickerWrapper}>
                <div>
                  <DatePicker
                    className={styles.desktopOnly}
                    selected={startDate}
                    onChange={setDate}
                    startDate={startDate}
                    endDate={endDate}
                    selectsRange
                    withPortal
                    customInput={
                      <img src={CalendarSVG} alt="calendar" className={styles.calendar} />
                    }
                  />
                </div>
              </div>
            </div>
            <button type="button" className={`${styles.desktopOnly} ${styles.more}`} onClick={() => openExport((old) => !old)}>
              <MoreDotsSvg className={styles.moreIcon} />
            </button>
          </div>
          {openedExport && (
          <div ref={refWrapper}>
            <ExportFile
              shop={defaultShop}
              openExport={openExport}
            />
          </div>
          )}
        </div>
        <button
          type="button"
          className={filter}
          onClick={() => {
            setFilter(styles.disable);
            setStyle(styles.form);
          }}
        >
          Open filter
        </button>
      </div>
      <PanelContentTablePaymentsDetail
        items={items}
        defaultShop={defaultShop}
        typePanel={typePanel}
        supportItems={supportItems}
      />
      <PanelContentTablePaymentsDetailMobile
        items={items}
        supportItems={supportItems}
        setItem={setItem}
        defaultShop={defaultShop}
      />
      {item && <BottomSheetInvoices item={item} setItem={setItem} />}
    </>
  );
}
