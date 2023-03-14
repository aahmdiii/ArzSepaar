import React from "react";
import PropTypes from "prop-types";
import PanelContentWidget from "../../components/elements/panel-content-widget";
import PanelContentTable from "../../components/elements/panel-content-table";
import { PROVIDER_PANEL_OPTIONS, PROVIDER_PANEL_SUB_OPTIONS, PROVIDER_TRANSACTION_OPTIONS } from "../../configs/consts";
import { useState, useEffect } from "react";
import Footer from "../../components/elements/footer";
import { getStatistics } from "../../apis";
import PanelContentSettings from "../../components/elements/panel-content-settings";
import PanelContentAccount from "../../components/elements/panel-content-account";
import { useSelector } from "react-redux";
import PanelContentWithdraw from "../../components/elements/panel-content-withdraw";

export default function PanelContent({ selectedItem, setSelectedItem }) {
  const [monthly, setMonthly] = useState(0);
  const [total, setTotal] = useState(0);
  const { defaultShop } = useSelector((state) => state.app);

  useEffect(() => {
    getStatistics("monthly-average").then((res) => {
      setMonthly(res.average);
    });
    getStatistics("balance").then((res) => {
      setTotal(res?.balance || 0);
    });
  }, [defaultShop]);

  const [selectedTab, setSelectedTab] = useState(PROVIDER_TRANSACTION_OPTIONS[0].value);
  const [withdrawTab, setWithdrawTab] = useState(false);
  return (
    <div className="panel-content-wrapper">
      {selectedItem === PROVIDER_PANEL_OPTIONS[0].value && <div></div>}
      {selectedItem === PROVIDER_PANEL_OPTIONS[1].value && (
        <div className="w-100">
          <div className={"panel-content-widget-wrapper-single w-100 overflow-hidden"}>
            <PanelContentWidget
              title={"Available Balance"}
              value={total}
              currencyLocale={"en-US"}
              actionText={"Withdraw"}
              secValue={-1}
              setWithdrawTab={setWithdrawTab}
            />
          </div>
          {!withdrawTab && (
            <PanelContentTable title="Transaction history" selectedTab={selectedTab} setSelectedTab={setSelectedTab} stateType={selectedItem} />
          )}
          {withdrawTab && (
            <PanelContentWithdraw
              title="Withdrawal"
              value={total}
              selectedTab={selectedTab}
              setSelectedTab={setSelectedTab}
              stateType={selectedItem}
              setWithdrawTab={setWithdrawTab}
            />
          )}
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_OPTIONS[2].value && (
        <div className="w-100">
          <div className="wrapper-custom">
            <div className={"panel-content-widget-wrapper"}>
              <PanelContentWidget title={"Total amount received"} value={total} currencyLocale={"en-US"} secValue={-1} withMargin />
              <div className="panel-content-widget-divider display-small-up" />
              <PanelContentWidget title={"Average per month"} value={monthly} currencyLocale={"en-US"} secValue={-1} />
            </div>
          </div>
          <PanelContentTable title="Income analysis" selectedTab={selectedTab} setSelectedTab={setSelectedTab} stateType={selectedItem} />
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_OPTIONS[3].value && (
        <div className="w-100">
          <PanelContentSettings />
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_SUB_OPTIONS[0].value && (
        <div className="w-100">
          <PanelContentAccount />
        </div>
      )}
      <Footer />
    </div>
  );
};

PanelContent.propTypes = {
  selectedItem: PropTypes.string,
  setSelectedItem: PropTypes.func.isRequired,
};
