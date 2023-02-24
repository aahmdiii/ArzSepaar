import React from "react";
import MagnifierSVG from "../../media/svg/magnifier.svg";

const SearchBox = ({ walletAddress, setWalletAddress, style }) => {
  return (
    <div style={{ alignItems: "center", display: "flex", minWidth: 100, ...style }}>
      <div className={"panel-content-table-filter-form-search-button"}>
        <MagnifierSVG className={"panel-content-table-filter-form-search-button-icon"} />
      </div>
      <input
        className={"panel-content-table-filter-form-search-field"}
        style={{ display: "flex", flex: 1, maxWidth: 250 }}
        type={"text"}
        placeholder={"Wallet address"}
        name={"search"}
        value={walletAddress}
        onChange={(e) => setWalletAddress(e.target.value)}
      />
    </div>
  );
};

export default SearchBox;
