import { useState } from "react";
import { useSelector } from "react-redux";
import { PROVIDER_SETTINGS_OPTIONS } from "../../configs/consts";
import SettingsNotifications from "./panel-content-settings-notifications";
import SettingsSecurity from "./panel-content-settings-security";
import SettingsShopSettings from "./panel-content-settings-shop-settings";
import PanelContentTablePaymentsTab from "./panel-content-table-payments-tab";
import PanelContentTableTab from "./panel-content-table-tab";

const PanelContentSettings = () => {
  const [type] = useState("Provider"); // devMode
  const [items] = useState(PROVIDER_SETTINGS_OPTIONS.filter((option) => option.type === type).map((option) => option.value));
  const [selectedTab, setSelectedTab] = useState(PROVIDER_SETTINGS_OPTIONS[0].value);
  return (
    <div className={"panel-content-settings"}>
      <div className={"panel-content-table-tab-container"}>
        <PanelContentTableTab items={items || []} selectedTab={selectedTab} setSelectedTab={setSelectedTab} />
      </div>

      <div className={"panel-content-table-body-wrapper"}>
        {/* <PanelContentTablePaymentsTab /> */}
        {selectedTab === "Security" && <SettingsSecurity />}
        {selectedTab === "Notifications" && <SettingsNotifications />}
        {selectedTab === "Shop settings" && <SettingsShopSettings />}
      </div>
    </div>
  );
};
export default PanelContentSettings;
