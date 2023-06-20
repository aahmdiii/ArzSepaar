import React, { useEffect, useRef, useState } from 'react';
import styles from './index.module.scss';
import SearchBox from '../../../../../../components/elements/SearchBox';
import Button from '../../../../../../components/elements/Button';
import { ReactComponent as Close } from '../../../../../../media/svg/close-menu.svg';
import download from '../../../../../../media/svg/green-download.svg';
import ExportFile from '../../../../PanelContent/PanelContentTable/TablePaymentsTab/ExportFile';

export default function Search() {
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
              placeholder="ID"
              style={{
                display: 'flex',
                flex: 1,
                marginTop: 10,
              }}
            />
          </div>
          <div className={styles.searchBox}>
            <SearchBox
              placeholder="Amount"
              style={{
                display: 'flex',
                flex: 1,
                marginTop: 10,
              }}
            />
          </div>
          <div className={styles.searchBox}>
            <SearchBox
              placeholder="Email"
              style={{
                display: 'flex',
                flex: 1,
                marginTop: 10,
              }}
            />
          </div>
        </div>
        <div className={styles.close}>
          <button type="button" onClick={() => { setStyle(styles.disable); setFilter(styles.openFilter); }}>
            <Close className={styles.closeImage} />
          </button>
        </div>
        <div className={styles.bottom}>
          <Button
            title="Apply"
            style={{ marginTop: 10 }}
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
                <ExportFile />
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
