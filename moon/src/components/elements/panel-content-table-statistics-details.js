import { CoinColors } from "../../configs/consts";
import { IMG } from "../../helpers/images";
import useWindowDimensions from "../../helpers/windowDimensions";
import { ReactComponent as Tether } from "../../media/svg/tether.svg";
import BoxPercentage from "./box-percentage";

const tableHead = [
  { title: "Currency", flex: 1.15 },
  { title: "Percent", flex: 2 },
  { title: "Sum", flex: 1 },
];
const Counter = { item: 1 };

const PanelContentTableStatisticsDetails = ({ data }) => {
  const { height, width } = useWindowDimensions();
  return (
    <div className={"panel-content-table-payments-tab-table-statistics"}>
      <div className={"panel-content-table-statictics-content-header"}>
        {tableHead.map((item) => (
          <div
            className={"panel-content-table-payments-tab-table-head"}
            style={{ flex: item.flex, textAlign: item.title === "Sum" ? "end" : item.title === "Percent" ? "center" : "start" }}
            key={item.title}
          >
            {item.title}
          </div>
        ))}
      </div>
      <div className={"panel-content-table-payments-content-container"}>
        {data?.map((item, index) => {
          Counter.item++;
          return (
            <div className={`panel-content-table-statictics-details-content ${Counter.item % 2 === 0 ? "dark-bg" : ""}`} key={index}>
              <div style={{ display: "flex", flex: 1.25, alignItems: "center" }}>
                <img src={IMG[item.coin_code]} alt={item.coin_name} className="icon-currency" />
                {/* <Tether className="icon-currency" /> */}
                <div className={"title-6"}>{` ${item.coin_code} ${width >= 480 ? `(${item.network_name})` : ""}`}</div>
              </div>
              <div className={"flex-row m-y-auto title-6"} style={{ display: "flex", flex: 2, justifyContent: "center" }}>
                {item.percent.toLocaleString("US-en", { maximumFractionDigits: 0 })}%
                <div className=" display-extra-small-up">
                  <BoxPercentage percent={item.percent} color={CoinColors[item.coin_code]} />
                </div>
              </div>
              <div className={"title-6-b"} style={{ display: "flex", flex: 1, justifyContent: "end", alignItems: "center" }}>
                {item.network_total.toLocaleString("US-en").replace(",", " ") + " $"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PanelContentTableStatisticsDetails;
