import { useState } from "react";
import ".././../styles/app.scss";
import PanelContainer from "../../components/containers/PanelContainer";
import PanelContent from "../../components/elements/panel-content";
import PanelTopMenu from "../../components/elements/panel-top-menu";
import PanelSidebar from "../../components/elements/panel-sidebar";
import MenuMobile from "../../components/elements/menu-mobile";
import { Provider as StoreProvider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { persistStore } from "redux-persist";
import store from "../../redux/store";
import { PROVIDER_PANEL_OPTIONS } from "../../configs/consts";

export default function Panel() {
  const [selectedItem, setSelectedItem] = useState(PROVIDER_PANEL_OPTIONS[1].value);
  const [menuIsOpen, openMenu] = useState(false);

  let persistor = persistStore(store);
  return (
    <StoreProvider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <PanelContainer className="panel-container">
          <div className="panel-wrapper">
            <PanelTopMenu selectedItem={selectedItem} setSelectedItem={setSelectedItem} menuStatus={menuIsOpen} openMenu={openMenu} />
            <div className="custom-div">
              <PanelSidebar selectedItem={selectedItem} setSelectedItem={setSelectedItem} />
              <PanelContent selectedItem={selectedItem} setSelectedItem={setSelectedItem} />
            </div>
            <MenuMobile selectedItem={selectedItem} setSelectedItem={setSelectedItem} menuStatus={menuIsOpen} openMenu={openMenu} />
          </div>
        </PanelContainer>
      </PersistGate>
    </StoreProvider>
  );
}
