import React from 'react';
import styles from './ToggleSwitch.module.scss';

export default function ToggleSwitch({
  item, id, checked = false, onClick,
}) {
  return (
    <div className={styles.wrapper} onChange={() => onClick(item)}>
      <input type="checkbox" id={id} defaultChecked={checked} />
      { /* eslint-disable-next-line */ }
      <label htmlFor={id}>
        Toggle
      </label>
    </div>
  );
}
