import { useState } from "react";
import { PROVIDER_SETTINGS_OPTIONS } from "../../../configs/consts";
import SettingsNotifications from "../../../components/elements/panel-content-settings-notifications";
import SettingsSecurity from "../../../components/elements/panel-content-settings-security";
import SettingsShopSettings from "../../../components/elements/panel-content-settings-shop-settings";
import PanelContentTableTab from "../../../components/elements/panel-content-table-tab";

export default function PanelContentSettings() {
  const [type] = useState("Provider"); // devMode
  const [items] = useState(PROVIDER_SETTINGS_OPTIONS.filter((option) => option.type === type).map((option) => option.value));
  const [selectedTab, setSelectedTab] = useState(PROVIDER_SETTINGS_OPTIONS[0].value);
  return (
    <div className={"panel-content-settings"}>
      <div className={"panel-content-table-tab-container"}>
        <PanelContentTableTab items={items || []} selectedTab={selectedTab} setSelectedTab={setSelectedTab} />
      </div>
      <div className={"panel-content-table-body-wrapper"}>
        {selectedTab === "Security" && <SettingsSecurity />}
        {selectedTab === "Notifications" && <SettingsNotifications />}
        {selectedTab === "Shop settings" && <SettingsShopSettings />}
      </div>
    </div>
  );
};
