import CurrencyFormatter from "../../../helpers/currency-formatter";
import ArrowRight from "../../../media/svg/arrow-right.svg";
import GearSVG from "../../../media/svg/gear.svg";
import styles from "./PanelContentWidget.module.scss";

export default function PanelContentWidget({ title, value, secValue, currencyLocale, actionURL, actionText, setWithdrawTab }) {
  value = CurrencyFormatter(value, currencyLocale);
  actionURL = "#";

  return (
    <div className={styles.panelContentWidget}>
      <div className={styles.panelContentWidgetHeader}>{title}</div>
      <div className={styles.panelContentWidgetBody}>
        <div className={styles.panelContentWidgetBodyHor}>
          <div className={styles.display}>
            <div className={styles.panelContentWidgetCurrencyContainer}>{value}</div>
            <p className={styles.panelContentWidgetCurrencySymbol}>$</p>
          </div>
          {secValue !== -1 && (
            <div className={styles.display}>
              <div className={styles.panelContentWidgetCurrencySecondValue}>{secValue}</div>
              <p className={`${styles.panelContentWidgetCurrencySymbol} ${styles.symbolSmall}`}>$</p>
            </div>
          )}
        </div>
        {actionText && (
          <div
            className={styles.panelContentWidgetLink}
            // onClick={() => setWithdrawTab((old) => !old)}
          >
            {actionText}
            {actionText === "Hedge fund settings" ? (
              <GearSVG className={styles.panelContentWidgetSvg} />
            ) : (
              <ArrowRight className={styles.panelContentWidgetSvg} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
