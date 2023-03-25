import React from "react";
import styles from "./ContainerBox.module.scss";

export default function ContainerBox (props) {
  return (
    <div className={styles.containerBox} id={props.id || "noId"}>
      <div className={styles.titleStyle1}>{props.title}</div>
      <div className={styles.titleStyle3}>{props.subTitle}</div>
      {props.children}
    </div>
  );
};
