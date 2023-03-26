import BoxMultiPercentage from "./BoxMultiPercentage";
import CurrencyFormatter from "../../../../../helpers/currency-formatter";
import styles from "./index.module.scss";

const tableHead = [{ item: "Currency" }, { item: "Percent" }, { item: "Sum" }];
const Counter = { item: 1 };

export default function PanelContentTableStatisticsSection({ data }) {
  let total = 0;
  data?.map((i) => (total += parseInt(i.network_total)));
  return (
    <div className={styles.panelContentTableStatisticsSection}>
      <div className={styles.title7}>Total amount for chosen period</div>
      <div className={styles.displayInlineFlex}>
        <div className={styles.title31b}>{CurrencyFormatter(total, "en-US")}</div>
        <p className={styles.title31}>$</p>
      </div>
      <BoxMultiPercentage data={data} />
    </div>
  );
};
