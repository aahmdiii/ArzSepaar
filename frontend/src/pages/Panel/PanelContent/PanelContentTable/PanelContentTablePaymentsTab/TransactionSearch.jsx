import React, { useEffect, useRef, useState } from 'react';
import styles from './TransactionSearch.module.scss';
import SearchBox from '../../../../../components/elements/SearchBox';
import Button from '../../../../../components/elements/Button';
import download from '../../../../../media/svg/green-download.svg';
import ExportFile from './ExportFile';
import DropDownMenu from '../../DropDownMenu';
import { FEE_PAID_BY_USER, FIXED_RATE, PAYMENTS_STATUS_OPTIONS } from '../../../../../configs/consts';
import close from '../../../../../media/svg/close-menu.svg';

export default function TransactionSearch({
  getData,
  filterSearch,
  dispatch,
  currencies,
  defaultShop,
}) {
  const [style, setStyle] = useState();
  const [filter, setFilter] = useState();
  const refWrapper = useRef();
  const [openedExport, openExport] = useState(false);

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
  useEffect(() => {
    setStyle(styles.disable);
    setFilter(styles.openFilter);
  }, []);
  return (
    <div className={styles.searchFilterWrapper}>
      <div className={style}>
        <div className={styles.search}>
          <div className={styles.searchBox}>
            <SearchBox
              placeholder="Reference"
              style={{
                display: 'flex',
                flex: 1,
                marginTop: 10,
              }}
              dispatch={dispatch}
              field="reference"
              value={filterSearch.reference}
            />
          </div>
          <div className={styles.searchBox}>
            <SearchBox
              placeholder="Reference"
              style={{
                display: 'flex',
                flex: 1,
                marginTop: 10,
              }}
              dispatch={dispatch}
              field="reference"
              value={filterSearch.reference}
            />
          </div>
          <div className={styles.searchBox}>
            <SearchBox
              placeholder="Payin hash"
              style={{
                display: 'flex',
                flex: 1,
                marginTop: 10,
              }}
              dispatch={dispatch}
              field="payment__transactions__transaction_hash"
              value={filterSearch.payment__transactions__transaction_hash}
            />
          </div>
          <div className={styles.searchBox}>
            <SearchBox
              placeholder="Payin address"
              style={{
                display: 'flex',
                flex: 1,
                marginTop: 10,
              }}
              dispatch={dispatch}
              field="payment__address"
              value={filterSearch.payment__address}
            />
          </div>
          <div className={styles.dropDown}>
            <DropDownMenu
              itemsList={PAYMENTS_STATUS_OPTIONS}
              selectedItem={filterSearch.status}
              dispatch={dispatch}
              field="status"
            />
          </div>
          <div className={styles.dropDown}>
            <DropDownMenu
              itemsList={FIXED_RATE}
              selectedItem={filterSearch.payment__fixed_rate}
              dispatch={dispatch}
              field="payment__fixed_rate"
            />
          </div>
          <div className={styles.dropDown}>
            <DropDownMenu
              itemsList={currencies}
              selectedItem={filterSearch.payment__currency}
              dispatch={dispatch}
              field="payment__currency"
            />
          </div>
          <div className={styles.dropDown}>
            <DropDownMenu
              itemsList={FEE_PAID_BY_USER}
              selectedItem={filterSearch.payment__fee_paid_by_user}
              dispatch={dispatch}
              field="payment__fee_paid_by_user"
            />
          </div>
        </div>
        <div className={styles.close}>
          <button type="button" onClick={() => { setStyle(styles.disable); setFilter(styles.openFilter); }}>
            <img className={styles.closeImage} src={close} alt="close" />
          </button>
        </div>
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
  );
}
