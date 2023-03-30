import styles from "./PanelContentTableTab.module.scss";

export default function PanelContentTableTab({items, selectedTab, setSelectedTab}) {
  return (
    items &&
    items.map((itemText) => {
      return (
        <div
          className={`${styles.panelContentTableTab} ${selectedTab === itemText ? styles.selected : ""}`}
          key={itemText}
          onClick={() => {
            itemText !== "Hedge fund" && setSelectedTab(itemText);
          }}
        >
          {itemText}
        </div>
      );
    })
  );
};
