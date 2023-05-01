import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { PROVIDER_TRANSACTION_OPTIONS } from '../../../../configs/consts';
import PanelContentTableTab from '../../../../components/elements/PanelContentTableTab';
import PanelContentTablePaymentsTab from './PanelContentTablePaymentsTab';
import PanelContentTableStatisticsDetails from './PanelContentTableStatisticsDetails';
import PanelContentTableStatisticsSection from './PanelContentTableStatisticsSection';
import Pagination from './pagination';
import { getNetworkPercentage } from '../../../../apis';
import styles from './index.module.scss';
import PaymentLink from '../PaymentLink';

export default function PanelContentTable({
  selectedTab, setSelectedTab, stateType, support, typePanel,
}) {
  const [type] = useState('Provider'); // devMode
  const [items] = useState(PROVIDER_TRANSACTION_OPTIONS.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [data, setData] = useState([]);
  const [dateGt] = useState();
  const [dateLt] = useState();
  const { defaultShop } = useSelector((state) => state.app);

  useEffect(() => {
    getNetworkPercentage(dateGt, dateLt).then((res) => {
      setData(res);
    });
  }, [defaultShop, dateGt, dateLt]);

  return (
    <div className={styles.container}>
      <div className={styles.tabContainer}>
        <div className={styles.tabWrapper}>
          {(stateType === 'Payment tools') && (
            <PanelContentTableTab
              items={items}
              selectedTab={selectedTab}
              setSelectedTab={setSelectedTab}
              stateType={stateType}
              support={support}
            />
          )}
        </div>
      </div>
      <div className={styles.wrapper}>
        <PaymentLink />
        <div className={styles.contentWrapper} style={{ minHeight: 400 }}>
          {stateType === 'Statistics' && <PanelContentTableStatisticsSection data={data} />}
          {(stateType === 'Payment tools' || support === 'Invoices') && (
          <PanelContentTablePaymentsTab
            tabs={selectedTab}
            setPages={setPages}
            setPage={setPage}
            page={page}
            typePanel={typePanel}
          />
          )}

          {stateType === 'Statistics' && <PanelContentTableStatisticsDetails data={data} />}
        </div>
      </div>
      <Pagination pages={pages} page={page} setPage={setPage} />
    </div>
  );
}
