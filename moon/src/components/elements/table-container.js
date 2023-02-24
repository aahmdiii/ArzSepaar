import { get } from "lodash";
import ToggleSwitch from "./toggle-switch";

const Table = ({ tableHead, list, notification, onChange }) => {
  if (notification)
    return (
      <div className="table-container">
        <div className={"table-header"}>
          {tableHead.map((item) => {
            return (
              <div style={{ display: "flex", flex: item.flex || 1 }} key={item.item}>
                {item.title}
              </div>
            );
          })}
        </div>
        <div className={"table-content-container"}>
          {list?.map((item, index) => {
            return (
              <div className={"table-content-items"} key={index}>
                {tableHead.map((i, idx) => (
                  <div key={i.item} className={`table-content-item ${i.secondColor ? i.secondColor : ""}`} style={{ flex: i.flex || 1 }}>
                    {idx === 0 ? (
                      <div>{item.title}</div>
                    ) : (
                      <ToggleSwitch id={i.title + item.title} checked={item[i.item]} item={[item.id, i.item]} onClick={onChange} />
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    );

  return (
    <div className="table-container">
      <div className={"table-header"}>
        {tableHead.map((item) => {
          return (
            <div style={{ display: "flex", flex: item.flex || 1 }} key={item.item}>
              {item.title}
            </div>
          );
        })}
      </div>
      <div className={"table-content-container"}>
        {list?.map((item, index) => {
          return (
            <div className={"table-content-items"} key={index}>
              {tableHead.map((i) => (
                <div key={i.item} className={`table-content-item ${i.secondColor ? i.secondColor : ""}`} style={{ flex: i.flex || 1 }}>
                  {get(item, i.item)}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Table;
