import CurrencyFormatter from "../../../helpers/currency-formatter";
import ArrowRight from "../../../media/svg/arrow-right.svg";
import GearSVG from "../../../media/svg/gear.svg";

export default function PanelContentWidget({ title, value, secValue, currencyLocale, actionURL, actionText, setWithdrawTab }) {
  value = CurrencyFormatter(value, currencyLocale);
  actionURL = "#";

  return (
    <div className={"panel-content-widget"}>
      <div className={"panel-content-widget-header"}>{title}</div>
      <div className={"panel-content-widget-body"}>
        <div className="panel-content-widget-body-hor">
          <div className="display-flex">
            <div className={"panel-content-widget-currency-container"}>{value}</div>
            <p className={"panel-content-widget-currency-symbol"}>$</p>
          </div>
          {secValue !== -1 && (
            <div className="display-flex">
              <div className={"panel-content-widget-currency-second-value"}>{secValue}</div>
              <p className={"panel-content-widget-currency-symbol symbol-small"}>$</p>
            </div>
          )}
        </div>
        {actionText && (
          <div
            className={"panel-content-widget-link cursor-pointer"}
            // onClick={() => setWithdrawTab((old) => !old)}
          >
            {actionText}
            {actionText === "Hedge fund settings" ? (
              <GearSVG className={"panel-content-widget-svg"} />
            ) : (
              <ArrowRight className={"panel-content-widget-svg"} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
