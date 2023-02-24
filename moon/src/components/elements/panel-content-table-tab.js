const PanelContentTableTab = ({ items, selectedTab, setSelectedTab }) => {
  return (
    items &&
    items.map((itemText) => {
      return (
        <div
          className={`panel-content-table-tab ${selectedTab === itemText ? "selected" : ""}`}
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

export default PanelContentTableTab;
