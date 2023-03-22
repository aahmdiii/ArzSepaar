import React from "react";
import styles from "./ToggleSwitch.module.scss";
export default function ToggleSwitch({ item, id, checked, onClick }) {
  return (
    <div className={styles.toggleSwitchWrapper} onChange={() => onClick(item)}>
      <input type="checkbox" id={id} checked={checked} />
      <label for={id}>Toggle</label>
    </div>
  );
};
