import React, { useState } from "react";
import { BsChevronRight } from "react-icons/bs";
import { PngImags } from "../../helpers/images";

const SelectField = (props) => {
  return (
    <div style={props.style}>
      {props.list.map((i) => (
        <div
          key={i.id}
          className={props.default.id !== i.id ? "selector-container-selected" : "selector-container"}
          onClick={() => props.onSelect(i)}
        >
          <div className="selector-wrapper">
            <img className="selector-img " alt="profile" src={PngImags.shop} />
            <div className="selector-text-wrapper">
              <div className="title-text">{i.name}</div>
              <div className={`title-sub-text${props.default.id !== i.id ? "-blue" : ""}`}>
                {props.default.id === i.id ? "Current shop" : "Choose"}
              </div>
            </div>
          </div>
          {props.default.id !== i.id && <BsChevronRight size={20} style={{ marginRight: 10, color: "#2563EB" }} />}
        </div>
      ))}
    </div>
  );
};

export default SelectField;
