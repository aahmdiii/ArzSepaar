/* eslint-disable */
import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import moment from 'moment/moment';
import styles from './index.module.scss';
import { ReactComponent as ChartBar } from '../../../media/svg/chartBar.svg';
import { ReactComponent as ChartArea } from '../../../media/svg/areaChart.svg';
import Search from '../Search';
import BarChart from './BarChart';
import AreaChart from './AreaChart';
import TotalAmount from '../TotalAmount';

let bar = <BarChart />;
let area = <AreaChart />;

export default function ChartComponent({
  totalInvoice,
  setSince,
  setUntil,
  setTypeUnit,
  loading,
}) {
  const [charts, setCharts] = useState();
  const [barButton, setBarButton] = useState();
  const [areaButton, setAreaButton] = useState();

  function chart() {
    const newXAxis = [];
    const newYAxis = [];
    totalInvoice.forEach((i) => {
      newXAxis.push(moment(i.date).format('ll'));
      newYAxis.push(i.sum);
    });
    bar = <BarChart xAxis={newXAxis} yAxis={newYAxis} />;
    area = <AreaChart xAxis={newXAxis} yAxis={newYAxis} />;
  }
  useEffect(() => {
    chart();
    setCharts(bar);
    setBarButton(`${styles.clicked} ${styles.buttonBar} `);
    setAreaButton(styles.areaButton);
  }, [totalInvoice]);

  return (
    <>
        <Search setSince={setSince} setUntil={setUntil} setTypeUnit={setTypeUnit} >
        <div className={styles.search}>
          <button
            type="button"
            onClick={() => {
              setCharts(bar);
              setBarButton(`${styles.clicked} ${styles.buttonBar} `);
              setAreaButton(styles.areaButton);
            }}
            className={barButton}
          >
            <ChartBar
              className={`${styles.bar}
                 ${(barButton !== styles.buttonBar)
                            && styles.chartBarSvg}`}
            />
          </button>
          <button
            type="button"
            onClick={() => {
              setCharts(area);
              setBarButton(styles.buttonBar);
              setAreaButton(`${styles.clicked} ${styles.areaButton}`);
            }}
            className={areaButton}
          >
            <ChartArea
              className={`${styles.bar}
                 ${(areaButton !== styles.areaButton)
                            && styles.chartBarSvg}`}
            />
          </button>
        </div>
      </Search>
      <TotalAmount data={totalInvoice} loading={loading} />
      <div className={styles.colorChart}>
        {charts}
      </div>
    </>
  );
}

ChartComponent.propTypes = {
  totalInvoice: PropTypes.number.isRequired,
  setSince: PropTypes.number.isRequired,
  setUntil: PropTypes.number.isRequired,
};
