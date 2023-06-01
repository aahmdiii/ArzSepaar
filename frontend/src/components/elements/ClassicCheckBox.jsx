import React from 'react';
import styles from './ClassicCheckBox.module.scss';

export default function ClassicCheckBox({
  list, listKey, setList,
}) {
  return (
    <label className={styles.modalCheck} htmlFor={`${list[listKey].currency_name} checkBox`}>
      <input
        id={`${list[listKey].currency_name} checkBox`}
        type="checkbox"
        value={list[listKey].currency_name}
        defaultChecked={list[listKey].enabled}
        onClick={() => {
          setList((prev) => ({
            ...prev,
            [listKey]: { enabled: [!list[listKey].enabled] },
          }));
        }}
      />
      <span className="checkmark" />
    </label>
  );
}
