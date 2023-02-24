import { PROVIDER_TRANSACTION_OPTIONS } from "../../configs/consts";
import { useState, useEffect } from "react";
import PanelContentTableTab from "./panel-content-table-tab";
import PanelContentTablePaymentsTab from "./panel-content-table-payments-tab";
import PanelContentTableWithdrawalsTab from "./panel-content-table-withdrawals-tab";
import PanelContentTableStatisticsDetails from "./panel-content-table-statistics-details";
import PanelContentTableStatisticsSection from "./panel-content-table-statistics-section";
import DropDownMenuCustom from "./drop-down-menu-custom";
import Pagination from "./pagination";
import { getNetworkPercentage } from "../../apis";
import { useSelector } from "react-redux";
// import {TransactionContext} from "../../contexts/transaction";

const PanelContentTable = ({ selectedTab, setSelectedTab, stateType, title }) => {
  // const [{list, loading, error}] = useContext(TransactionContext)
  const [type] = useState("Provider"); // devMode
  const [items] = useState(PROVIDER_TRANSACTION_OPTIONS.filter((option) => option.type === type).map((option) => option.value));
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [data, setData] = useState([]);
  const [dateGt, setDateGt] = useState();
  const [dateLt, setDateLt] = useState();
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
          {/* {stateType === "Statistics" && <DropDownMenuCustom setDateLt={setDateLt} setDateGt={setDateGt} />} */}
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

export default PanelContentTable;
