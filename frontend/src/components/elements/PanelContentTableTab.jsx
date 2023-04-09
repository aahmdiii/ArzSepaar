import React from 'react';
import styles from './PanelContentTableTab.module.scss';

export default function PanelContentTableTab({ items, selectedTab, setSelectedTab }) {
  return (
    items
    && items.map((itemText) => (
      <button
        className={`${styles.top} ${selectedTab === itemText ? styles.selected : ''}`}
        key={itemText}
        onClick={() => {
          itemText !== 'Hedge fund' && setSelectedTab(itemText);
        }}
        type="button"
      >
        {itemText}
      </button>
    ))
  );
}
