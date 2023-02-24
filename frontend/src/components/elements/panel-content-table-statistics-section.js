import BoxMultiPercentage from "./box-multi-percentage";
import SearchBox from "./search-box";
// import DropDownMenu from "./drop-down-menu";
import CurrencyFormatter from "../../helpers/currency-formatter";

const tableHead = [{ item: "Currency" }, { item: "Percent" }, { item: "Sum" }];
const Counter = { item: 1 };

const PanelContentTableStatisticsSection = ({ data }) => {
  let total = 0;
  data?.map((i) => (total += i.network_total));
  return (
    <div className={"panel-content-table-statistics-section"}>
      <div className="title-7">Total amount for chosen period</div>
      <div className={"display-inline-flex alignItems-center"}>
        <div className={"title-31b"}>{CurrencyFormatter(total, "en-US")}</div>
        <p className={"title-31"}>$</p>
      </div>
      <BoxMultiPercentage data={data} />
    </div>
  );
};

export default PanelContentTableStatisticsSection;
