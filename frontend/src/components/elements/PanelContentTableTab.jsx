import React from 'react';
import styles from './PanelContentTableTab.module.scss';

export default function PanelContentTableTab({ items, selectedTab, setSelectedTab }) {
  function buttons(itemText) {
    return itemText !== 'Hedge fund' && setSelectedTab(itemText);
  }
  return (
    items
    && items.map((itemText) => (
      <button
        className={`${styles.top} ${selectedTab === itemText ? styles.selected : ''}`}
        key={itemText}
        onClick={() => {
          buttons(itemText);
        }}
        type="button"
      >
        {itemText}
      </button>
    ))
  );
}
