import React, { useEffect, useRef, useState } from 'react';
import styles from './index.module.scss';
import { ReactComponent as Close } from '../../../../../../media/svg/close-menu.svg';
import SearchBox from '../../../../../../components/elements/SearchBox';
import download from '../../../../../../media/svg/green-download.svg';
import ExportFile from '../../../../../../components/elements/ExportFile';
import Button from '../../../../../../components/elements/Button';

export default function InvoiceToolSearch({
  filterSearch,
  dispatch,
  defaultShop,
  getData,
  count,
}) {
  const [style, setStyle] = useState();
  const [filter, setFilter] = useState();
  const refWrapper = useRef();
  const [openedExport, openExport] = useState(false);
  useEffect(() => {
    setStyle(styles.disable);
    setFilter(styles.openFilter);
  }, []);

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
    <div className={styles.searchFilterWrapper}>
      <div className={style}>
        <div className={styles.top}>
          <div className={styles.search}>
            <div className={styles.searchWrapper}>
              <SearchBox
                placeholder="Reference"
                style={{
                  display: 'flex',
                  flex: 1,
                  marginRight: 15,
                  marginTop: 10,
                }}
                dispatch={dispatch}
                field="reference"
                value={filterSearch.reference}
              />
            </div>
            <div className={styles.searchWrapper}>
              <SearchBox
                placeholder="Order ID"
                style={{
                  display: 'flex',
                  flex: 1,
                  marginRight: 15,
                  marginTop: 10,
                }}
                dispatch={dispatch}
                field="order_id"
                value={filterSearch.order_id}
              />
            </div>
          </div>
          <div className={styles.close}>
            <button type="button" onClick={() => { setStyle(styles.disable); setFilter(styles.openFilter); }}>
              <Close className={styles.closeImage} />
            </button>
          </div>
        </div>
        <div className={styles.bottom}>
          <Button
            title="Apply"
            style={{ marginTop: 10 }}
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
                  filterSearch={filterSearch}
                />
              </div>
            )}
          </div>
          <div className={styles.countSection}>
            <div className={styles.count}>
              Results found:
              &nbsp;
              {count}
              &nbsp;
            </div>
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
