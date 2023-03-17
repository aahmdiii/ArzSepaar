import React from "react";
import ReactTooltip from "react-tooltip";
import { CoinColors } from "../../configs/consts";
import { IMG } from "../../helpers/images";
import TooltipNetwork from "./tooltip-network";

const BoxMultiPercentage = ({ data }) => {
  return (
    <div className="panel-content-table-statistics-box">
      {data?.map((item, index) => {
        return (
          <>
            <div
              data-for="soclose"
              data-tip={index}
              className="cursor-pointer"
              key={item.currency_code + item.network_name}
              style={{ width: `${item.percent}%`, height: "100%", backgroundColor: CoinColors[item.currency_code] }}
            ></div>
            <ReactTooltip id="soclose" getContent={(index) => <TooltipNetwork index={index} data={data} />} place="bottom" effect="solid" />
          </>
        );
      })}

      {/* <ReactTooltip place="top" effect="solid">
        <p style={{ backgroundColor: "red" }}>{"1"}</p>
      </ReactTooltip> */}
    </div>
  );
};

export default BoxMultiPercentage;
