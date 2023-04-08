import React, { useRef, useEffect, useState } from 'react';
import DatePicker from 'react-datepicker';
import { useSelector } from 'react-redux';
import SearchBox from '../../../../../components/elements/SearchBox';
import 'react-datepicker/dist/react-datepicker.css';
import CompletedImg from '../../../../../media/png/check-mark.png';
import CanceledImg from '../../../../../media/png/uncheck-mark.png';
import PendingImg from '../../../../../media/png/pending-mark.png';
import ArrowRightOutline from '../../../../../media/svg/arrow-circle-right-outline.svg';
import { getCurrencies, getInvoices, getWithdrawals } from '../../../../../apis';
import DropDownMenu from '../../DropDownMenu';
import { COIN_STATUS, PAYMENTS_STATUS_OPTIONS, TransactionTableHead } from '../../../../../configs/consts';
import MoreDotsSvg from '../../../../../media/svg/more-dots-icon.svg';
import Modal from '../../../Modal';
import Table from './Table';
import ExportFile from './ExportFile';
import TransactionInfo from './TransactionInfo';
import BottomSheetInvoices from './BottomSheetInvoices';
import styles from './index.module.scss';

const perPage = 7;
const tableHead = [
  { item: 'id' },
  { item: 'Amount' },
  { item: 'Cryptocurrency Amount' },
  { item: 'Status' },
  { item: 'Wallet address' },
  { item: 'Date' },
];
const tableHeadMobile = [{ item: 'Amount' }, { item: 'Status' }, { item: 'Date' }];
const Counter = { item: 1 };

function PanelContentTablePaymentsDetail({ items }) {
  const [isModal, setModal] = useState(false);
  const [TransactionId, setTransactionId] = useState('0');
  const showDetails = (item) => {
    setTransactionId(item);
    setModal(true);
  };

  return (
    <div className={styles.desktopTableContainer}>
      <Table invoices={items} showDetails={showDetails} />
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
  return (
    <div className={styles.mobileTableContainer}>
      <div className={styles.tabsWrapper}>
        {tableHeadMobile.map((item) => (
          <div
            className={`${styles.tableHead} ${item.item === 'Date' ? styles.wlp : item.item === 'Status' ? styles.wmp : styles.wl}`}
            style={{ textAlign: item.item === 'Status' ? 'center' : 'left' }}
            key={item.item}
          >
            {item.item}
          </div>
        ))}
        <div className={styles.wm} />
      </div>
      <div className={styles.contentWrapper}>
        {items?.map((i, index) => {
          Counter.item++;
          return (
            <div className={`${styles.tableRow} ${Counter.item % 2 === 0 ? styles.darkBg : ''}`} key={index}>
              <div className={`${styles.rowItem} ${styles.wl}`}>
                {' '}
                {`${Number(i.amount)} $`}
              </div>
              <div style={{ padding: 0 }} className={`${styles.rowItem} ${styles.wmp} ${i.status}`}>
                <img
                  src={i.status === 'Completed' ? CompletedImg : i.status === 'Expired' ? CanceledImg : PendingImg}
                  alt="horse"
                  className={styles.completedImg}
                  style={{ margin: 'auto' }}
                />
              </div>
              <div className={`${styles.rowItem} ${styles.wlp}`}>{i.created_at.substring(0, 10)}</div>
              <div className={`${styles.rowItem} ${styles.wm} ${styles.section}`}>
                <div onClick={() => setItem(i)}>
                  <ArrowRightOutline className={styles.arrowRightOutline} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function PanelContentTablePaymentsTab({
  setPages, page, setPage, tabs,
}) {
  // const list = {"All Statuses": "All Statuses", "Completed": "Completed", "Canceled": "Canceled"}
  const [item, setItem] = useState();
  const [items, setItems] = useState();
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
      const coins = res.results.map((item) => ({ ...item, value: item.name }));
      coins.unshift({ id: 0, value: 'All currencies', code: null });
      setCurrencies(coins);
    });
  };

  const setDate = (dates) => {
    const [start, end] = dates;
    setStartDate(start);
    setEndDate(end);
    const startDate = `${start?.getFullYear()}-${(`0${Number(start?.getMonth()) + 1}`).slice(-2)}-${(`0${start?.getDate()}`).slice(-2)}`;
    const endDate = `${end?.getFullYear()}-${(`0${Number(end?.getMonth()) + 1}`).slice(-2)}-${(`0${end?.getDate()}`).slice(-2)}T23:59:58`;
    console.log('start,end', startDate, endDate);
    start ? setStartDateString(startDate) : setStartDateString(endDate);
    end ? setEndDateString(endDate) : setEndDateString(startDate);
  };

  useEffect(() => {
    getCurrenciesData();
  }, []);

  const getData = () => {
    console.log('currencies', currencies, currency, currencies?.find((i) => i.value === currency)?.coin_name);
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
    } else {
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
  useEffect(() => {
    getData();
  }, [page, status, currency, walletAddress, startDateString, endDateString, tabs]);

  useEffect(() => {
    if (page === 1) getData();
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

  return (
    <>
      <div className={styles.searchFilterWrapper}>
        <div className={styles.form}>
          <div className={styles.searchBoxWrapper}>
            <SearchBox setWalletAddress={setWalletAddress} walletAddress={walletAddress} style={{ display: 'flex', flex: 1, marginRight: 15 }} />
            <div className={`${styles.tableOnly} ${styles.datePicker}`}>
              <DatePicker
                selected={startDate}
                onChange={setDate}
                startDate={startDate}
                endDate={endDate}
                selectsRange
                // onChange={(date) => setDate(date)}
                withPortal
                customInput={(
                  <img
                    src={require('../../../../../media/svg/calendar.svg').default}
                    alt="calendar"
                    width={20}
                    height={20}
                  />
                )}
              />
              <div className={styles.moreIconWrapper} onClick={() => openExport((old) => !old)}>
                <MoreDotsSvg className={styles.moreIcon} />
              </div>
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
                      <img src={require('../../../../../media/svg/calendar.svg').default} alt="calendar" className={styles.calendar} />
                    }
                  />
                </div>
              </div>
            </div>
            <div className={`${styles.desktopOnly} ${styles.more}`} onClick={() => openExport((old) => !old)} ref={refWrapper}>
              <MoreDotsSvg className={styles.moreIcon} />
            </div>
          </div>
          {openedExport && <ExportFile shop={defaultShop} openExport={openExport} />}
        </div>
      </div>
      <PanelContentTablePaymentsDetail items={items} defaultShop={defaultShop} />
      <PanelContentTablePaymentsDetailMobile
        items={items}
        setItem={setItem}
        defaultShop={defaultShop}
      />
      {item && <BottomSheetInvoices item={item} setItem={setItem} />}
    </>
  );
}
