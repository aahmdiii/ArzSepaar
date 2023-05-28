import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { PROVIDER_TRANSACTION_OPTIONS, PROVIDER_TRANSACTIONS_OPTIONS } from '../../../../configs/consts';
import PanelContentTableTab from '../../../../components/elements/PanelContentTableTab';
import PanelContentTablePaymentsTab from './PanelContentTablePaymentsTab';
import PanelContentTableStatisticsDetails from './PanelContentTableStatisticsDetails';
import PanelContentTableStatisticsSection from '../../Analytics/TotalAmount';
import Pagination from './pagination';
import { getNetworkPercentage } from '../../../../apis';
import styles from './index.module.scss';
import InvoiceLink from '../InvoiceLink';
import Transactions from '../Transactions';
import CreateInvoice from '../InvoiceLink/CreatInvoice';

export default function PanelContentTable({
  selectedTab,
  setSelectedTab,
  stateType,
  support,
  typePanel,
  selectedTabTransaction,
  setSelectedTabTransaction,
}) {
  const [type] = useState('Provider'); // devMode
  let [items] = useState(PROVIDER_TRANSACTION_OPTIONS.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
  if (stateType === 'Transactions') {
    [items] = useState(PROVIDER_TRANSACTIONS_OPTIONS.filter(
      (option) => option.type === type,
    ).map(
      (option) => option.value,
    ));
  }
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [data, setData] = useState([]);
  const [dateGt] = useState();
  const [dateLt] = useState();
  const { defaultShop } = useSelector((state) => state.app);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    getNetworkPercentage(dateGt, dateLt).then((res) => {
      setData(res);
    });
  }, [defaultShop, dateGt, dateLt]);

  if (stateType === 'Invoice tools') {
    // eslint-disable-next-line no-param-reassign
    typePanel = 'Invoice tools';
  }

  if (open) {
    return (
      <>
        {(stateType === 'Invoice tools') && (
          <div className={styles.tabContainer}>
            <div className={styles.tabWrapper}>
              <PanelContentTableTab
                items={items}
                selectedTab={selectedTab}
                setSelectedTab={setSelectedTab}
                stateType={stateType}
                support={support}
              />
            </div>
          </div>
        )}
        <CreateInvoice setOpen={setOpen} />
      </>
    );
  }
  return (
    <div className={styles.container}>
      {(stateType === 'Invoice tools') && (
        <div className={styles.tabContainer}>
          <div className={styles.tabWrapper}>
            <PanelContentTableTab
              items={items}
              selectedTab={selectedTab}
              setSelectedTab={setSelectedTab}
              stateType={stateType}
              support={support}
            />
          </div>
        </div>
      )}
      <div className={styles.wrapper}>
        {(stateType === 'Invoice tools') && (
          <InvoiceLink setOpen={setOpen} />
        )}
        {(stateType === 'Transactions') && (
          <Transactions />
        )}
        {(stateType === 'Transactions') && (
          <div className={styles.tabContainerTransaction}>
            <div className={styles.tabWrapper}>
              <PanelContentTableTab
                items={items}
                selectedTab={selectedTabTransaction}
                setSelectedTab={setSelectedTabTransaction}
                stateType={stateType}
                support={support}
              />
            </div>
          </div>
        )}
        <div className={styles.contentWrapper} style={{ minHeight: 400 }}>
          {stateType === 'Analytics' && <PanelContentTableStatisticsSection data={data} />}
          {(stateType === 'Invoice tools' || support === 'Invoices' || stateType === 'Transactions') && (
          <PanelContentTablePaymentsTab
            tabs={selectedTab}
            setPages={setPages}
            setPage={setPage}
            page={page}
            typePanel={typePanel}
            stateType={stateType}
          />
          )}

          {stateType === 'Analytics' && <PanelContentTableStatisticsDetails data={data} />}
        </div>
      </div>
      <Pagination pages={pages} page={page} setPage={setPage} />
    </div>
  );
}
