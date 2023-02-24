import { IMG } from "../../helpers/images";
import { CoinColors } from "../../configs/consts";

const TooltipNetwork = ({ data, index }) => (
  <div style={{ width: 150 }}>
    <div style={{ display: "flex", flexDirection: "row" }}>
      <img src={IMG[data[index]?.coin_code]} alt={data[index]?.coin_code} className="coin-icon" />
      <h3 className="coin-name">{`${data[index]?.coin_code} (${data[index]?.network_name})`}</h3>
    </div>
    <div className="tooltip-divider" style={{ backgroundColor: CoinColors[data[index]?.coin_code] }} />
    <div>
      <h3 className="coin-info">
        <pre>{`${data[index]?.network_total}$${"  "}${data[index]?.percent.toLocaleString("US-en", {
          maximumFractionDigits: 0,
        })}%`}</pre>
      </h3>
    </div>
  </div>
);

export default TooltipNetwork;
