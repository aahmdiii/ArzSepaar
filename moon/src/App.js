import { useState } from "react";
import ContextProvider from "./contexts/index/app-provider";
import { Provider as StoreProvider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { persistStore } from "redux-persist";
import store from "../src/redux/store";
import Panel from "./components/containers/panel";
import PanelContent from "./components/elements/panel-content";
import PanelTopMenu from "./components/elements/panel-top-menu";
import PanelSidebar from "./components/elements/panel-sidebar";
import { PROVIDER_PANEL_OPTIONS } from "./configs/consts";
import "./styles/app.scss";
import MenuMobile from "./components/elements/menu-mobile";

function App() {
  const [selectedItem, setSelectedItem] = useState(PROVIDER_PANEL_OPTIONS[1].value);
  const [menuIsOpen, openMenu] = useState(false);

  let persistor = persistStore(store);
  return (
    <StoreProvider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <Panel className="panel-container">
          <div className="panel-wrapper">
            <PanelTopMenu selectedItem={selectedItem} setSelectedItem={setSelectedItem} menuStatus={menuIsOpen} openMenu={openMenu} />
            <div className="custom-div">
              <PanelSidebar selectedItem={selectedItem} setSelectedItem={setSelectedItem} />
              <PanelContent selectedItem={selectedItem} setSelectedItem={setSelectedItem} />
            </div>
            <MenuMobile selectedItem={selectedItem} setSelectedItem={setSelectedItem} menuStatus={menuIsOpen} openMenu={openMenu} />
          </div>
        </Panel>
      </PersistGate>
    </StoreProvider>
  );
}

export default App;
