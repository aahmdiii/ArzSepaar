import { useState } from "react";
import { PROVIDER_ACCOUNTS_OPTIONS } from "../../../../configs/consts";
import AccountSettings from "./AccountSettings";
import AccountShop from "./AccountShop";
import PanelContentTableTab from "../../../../components/elements/PanelContentTableTab";

export default function PanelContentAccount() {
  const [type] = useState("Provider"); // devMode
  const [items] = useState(PROVIDER_ACCOUNTS_OPTIONS.filter((option) => option.type === type).map((option) => option.value));
  const [selectedTab, setSelectedTab] = useState(PROVIDER_ACCOUNTS_OPTIONS[0].value);

  return (
    <div className={"panel-content-settings"}>
      <div className={"panel-content-table-tab-container"}>
        <PanelContentTableTab items={items || []} selectedTab={selectedTab} setSelectedTab={setSelectedTab} />
      </div>
      <div className={"panel-content-table-body-wrapper"}>
        {selectedTab === "Account settings" && <AccountSettings />}
        {selectedTab === "Shops" && <AccountShop />}
      </div>
    </div>
  );
};
