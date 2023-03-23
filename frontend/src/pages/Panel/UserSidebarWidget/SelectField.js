import React, { useState } from "react";
import { BsChevronRight } from "react-icons/bs";
import { PngImags } from "../../../helpers/images";
import styles from "./SelectField.module.scss";

export default function SelectField(props) {
  return (
    <div style={props.style}>
      {props.list.map((i) => (
        <div
          key={i.id}
          className={`${props.default.id !== i.id ? styles.selectorContainerSelected : styles.selectorContainer}`}
          onClick={() => props.onSelect(i)}
        >
          <div className={styles.selectorWrapper}>
            <img className={styles.selectorImg} alt="profile" src={PngImags.shop} />
            <div className={styles.selectorTextWrapper}>
              <div className={styles.titleText}>{i.name}</div>
              <div className={`${styles.titleSubText} ${props.default.id !== i.id ? styles.titleSubTextBlue : ""}`}>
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
