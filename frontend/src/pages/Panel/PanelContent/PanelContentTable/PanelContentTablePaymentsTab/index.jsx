import React, { useRef, useEffect, useState } from 'react';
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
import {
  COIN_STATUS, FEE_PAID_BY_USER, FEE_PAID_BY_USER_KEY,
  FIXED_RATE, FIXED_RATE_KEY,
  PAYMENTS_STATUS_OPTIONS,
  TransactionTableHead,
} from '../../../../../configs/consts';
import Modal from '../../../Modal';
import Table from './Table';
import ExportFile from './ExportFile';
import TransactionInfo from './TransactionInfo';
import BottomSheetInvoices from './BottomSheetInvoices';
import styles from './index.module.scss';
import Button from '../../../../../components/elements/Button';
import download from '../../../../../media/svg/green-download.svg';
import close from '../../../../../media/svg/close-menu.svg';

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
  const [status, setStatus] = useState('Status');
  const [currency, setCurrency] = useState('Currencies');
  const [fixedRate, setFixedRate] = useState('Fixed rate');
  const [feePaidByUser, setFeePaidByUser] = useState('Fee paid by user');
  const [currencies, setCurrencies] = useState();
  const [walletAddress, setWalletAddress] = useState();
  const [reference, setReference] = useState();
  const [hash, setHash] = useState();
  const { defaultShop } = useSelector((state) => state.app);
  const refWrapper = useRef();

  const getCurrenciesData = () => {
    getCurrencies().then((res) => {
      const coins = res.results.map((prev) => ({ ...prev, value: prev.name }));
      coins.unshift({ id: 0, value: 'All currencies', code: null });
      setCurrencies(coins);
    });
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
        reference,
        hash,
        FIXED_RATE_KEY[fixedRate],
        FEE_PAID_BY_USER_KEY[feePaidByUser],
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
  }, [page, tabs]);
  useEffect(() => {
    getDataSupport();
  }, [page, status, currency, walletAddress, tabs]);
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
          <div className={styles.searchWrapper}>
            <SearchBox
              placeholder="Reference"
              style={{
                display: 'flex',
                flex: 1,
                marginRight: 15,
                marginTop: 10,
              }}
              setWalletSearch={setReference}
              walletSearch={reference}
            />
            <SearchBox
              placeholder="Payin hash"
              style={{
                display: 'flex',
                flex: 1,
                marginRight: 15,
                marginTop: 10,
              }}
              setWalletSearch={setHash}
              walletSearch={hash}
            />
            <div className={styles.bottom}>
              <Button
                title="Apply"
                style={{ backgroundColor: '#65B567', color: 'white', marginTop: 10 }}
                onClick={() => getData()}
              />
              <div className={styles.exportWrapper}>
                <button className={styles.export} type="button" onClick={() => openExport((old) => !old)}>
                  <div className={styles.download}>
                    Export
                    <img className={styles.downloadImg} src={download} alt="download" />
                  </div>
                </button>
                {openedExport && (
                  <div ref={refWrapper}>
                    <ExportFile
                      shop={defaultShop}
                      openExport={openExport}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className={styles.searchWrapper}>
            <SearchBox
              placeholder="Payin address"
              style={{
                display: 'flex',
                flex: 1,
                marginRight: 15,
                marginTop: 10,
              }}
              setWalletSearch={setWalletAddress}
              walletSearch={walletAddress}
            />
            <div className={styles.dropDown}>
              <DropDownMenu
                itemsList={PAYMENTS_STATUS_OPTIONS}
                selectedItem={status}
                setSelectedItem={setStatus}
              />
            </div>
            <div className={styles.dropDown}>
              <DropDownMenu
                itemsList={FIXED_RATE}
                selectedItem={fixedRate}
                setSelectedItem={setFixedRate}
              />
            </div>
          </div>
          <div className={styles.searchWrapper}>
            <div className={styles.dropDown}>
              <DropDownMenu
                itemsList={currencies}
                selectedItem={currency}
                setSelectedItem={setCurrency}
              />
            </div>
            <div className={styles.dropDown}>
              <DropDownMenu
                itemsList={FEE_PAID_BY_USER}
                selectedItem={feePaidByUser}
                setSelectedItem={setFeePaidByUser}
              />
            </div>
          </div>
          <div className={styles.close}>
            <button type="button" onClick={() => { setStyle(styles.disable); setFilter(styles.openFilter); }}>
              <img className={styles.closeImage} src={close} alt="close" />
            </button>
          </div>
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
