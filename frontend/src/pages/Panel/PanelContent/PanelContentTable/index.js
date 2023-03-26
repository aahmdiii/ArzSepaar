import { PROVIDER_TRANSACTION_OPTIONS } from "../../../../configs/consts";
import { useState, useEffect } from "react";
import PanelContentTableTab from "../../../../components/elements/PanelContentTableTab";
import PanelContentTablePaymentsTab from "./PanelContentTablePaymentsTab";
import PanelContentTableStatisticsDetails from "./PanelContentTableStatisticsDetails";
import PanelContentTableStatisticsSection from "./PanelContentTableStatisticsSection";
import Pagination from "./pagination";
import { getNetworkPercentage } from "../../../../apis";
import { useSelector } from "react-redux";
import styles from "./index.module.scss";

export default function PanelContentTable({ selectedTab, setSelectedTab, stateType, title }) {
  const [type] = useState("Provider"); // devMode
  const [items] = useState(PROVIDER_TRANSACTION_OPTIONS.filter((option) => option.type === type).map((option) => option.value));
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
      <div className={styles.panelContentTableWrapper}>
        <h1 className={styles.panelContentTableHeader}>{title}</h1>
        <div className={styles.panelContentTableTabContainer}>
          {stateType === "Wallet" && <PanelContentTableTab items={items} selectedTab={selectedTab} setSelectedTab={setSelectedTab} />}
        </div>
        <div className={styles.panelContentTableBodyWrapper} style={{ minHeight: 400 }}>
          {stateType === "Statistics" && <PanelContentTableStatisticsSection data={data} />}
          {stateType === "Wallet" && <PanelContentTablePaymentsTab tabs={selectedTab} setPages={setPages} setPage={setPage} page={page} />}

          {stateType === "Statistics" && <PanelContentTableStatisticsDetails data={data} />}
        </div>
      </div>
      <Pagination pages={pages} page={page} setPage={setPage} />
    </div>
  );
};
