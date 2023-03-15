import { PROVIDER_TRANSACTION_OPTIONS } from "../../../configs/consts";
import { useState, useEffect } from "react";
import PanelContentTableTab from "../../../components/elements/panel-content-table-tab";
import PanelContentTablePaymentsTab from "../../../components/elements/panel-content-table-payments-tab";
import PanelContentTableStatisticsDetails from "../../../components/elements/panel-content-table-statistics-details";
import PanelContentTableStatisticsSection from "../../../components/elements/panel-content-table-statistics-section";
import Pagination from "../../../components/elements/pagination";
import { getNetworkPercentage } from "../../../apis";
import { useSelector } from "react-redux";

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
    <div className="w-100">
      <div className={"panel-content-table-wrapper"}>
        <h1 className={"panel-content-table-header"}>{title}</h1>
        <div className={"panel-content-table-tab-container"}>
          {stateType === "Wallet" && <PanelContentTableTab items={items} selectedTab={selectedTab} setSelectedTab={setSelectedTab} />}
        </div>
        <div className={"panel-content-table-body-wrapper"} style={{ minHeight: 400 }}>
          {stateType === "Statistics" && <PanelContentTableStatisticsSection data={data} />}
          {stateType === "Wallet" && <PanelContentTablePaymentsTab tabs={selectedTab} setPages={setPages} setPage={setPage} page={page} />}

          {stateType === "Statistics" && <PanelContentTableStatisticsDetails data={data} />}
        </div>
      </div>
      <Pagination pages={pages} page={page} setPage={setPage} />
    </div>
  );
};
