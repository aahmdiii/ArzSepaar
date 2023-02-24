import { IMG } from "../../helpers/images";
import CheckMark from "../../media/svg/check-mark.svg";
const DropDownMenu = ({ itemsList, selectedItem, setSelectedItem, withoutMargin }) => {
  const selectedItemHandler = (item) => setSelectedItem(item.value);

  return (
    <div className={`panel-content-table-payments-tab-filter-drop-down-wrapper`} style={{ marginLeft: withoutMargin ? 0 : 10 }}>
      <select
        className={"panel-content-table-payments-tab-filter-drop-down-options-wrapper"}
        onChange={(e) => setSelectedItem(e.target.value)}
        value={selectedItem}
      >
        {itemsList?.map((item) => {
          return (
            <option
              value={item.id}
              className={"drop-down-option"}
              // onClick={selectedItem === item.value ? selectedItemHandler(item.value) : null}
            >
              <div>{item.value || item.code}</div>
              {/* <img src={require("../../media/svg/check-mark.svg").default} alt={"alt"} width={20} height={20} /> */}
              <img src={IMG.BCH} alt="bitcoin" className="coin-img" />
            </option>
          );
        })}
      </select>
      <div className={"panel-content-table-payments-tab-filter-drop-down-arrow-container"}>
        <svg
          className={"panel-content-table-payments-tab-filter-drop-down-arrow"}
          version="1.2"
          baseProfile="tiny"
          id="Layer_1"
          x="0px"
          y="0px"
          viewBox="0 0 100 100"
          overflow="visible"
        >
          <path
            fill="#1D1D1B"
            d="M85.5,33.3c-1.8-2.1-4.9-2.4-7-0.6L50,56.9L21.6,32.8c-2.1-1.8-5.3-1.5-7,0.6c-1.8,2.1-1.5,5.3,0.6,7
                          l31.7,26.9c0,0,0.1,0.1,0.1,0.1c0.1,0.1,0.2,0.1,0.3,0.2c0.2,0.1,0.4,0.2,0.6,0.3c0.1,0.1,0.2,0.1,0.3,0.1c0.2,0.1,0.4,0.2,0.7,0.2
                          c0.1,0,0.2,0.1,0.3,0.1c0.3,0.1,0.6,0.1,1,0.1c0,0,0,0,0,0s0,0,0,0c0.3,0,0.6,0,1-0.1c0.1,0,0.2,0,0.3-0.1c0.2-0.1,0.4-0.1,0.7-0.2
                          c0.1,0,0.2-0.1,0.3-0.1c0.2-0.1,0.4-0.2,0.6-0.3c0.1-0.1,0.2-0.1,0.3-0.2c0,0,0.1-0.1,0.1-0.1l31.7-26.9
                          C87,38.6,87.3,35.4,85.5,33.3z"
          />
        </svg>
      </div>
    </div>
  );
};

export default DropDownMenu;
