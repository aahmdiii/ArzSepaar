import React, { useEffect, useState } from 'react';
import moment from 'moment/moment';
import styles from './index.module.scss';
import { ReactComponent as ChartBar } from '../../../../media/svg/chartBar.svg';
import { ReactComponent as ChartArea } from '../../../../media/svg/areaChart.svg';
import Search from '../Search';
import BarChart from './BarChart';
import AreaChart from './AreaChart';
import TotalAmount from '../TotalAmount';

export default function ChartComponent({
  totalInvoice,
  setSince,
  setUntil,
}) {
  const [xAxis, setXAxis] = useState([]);
  const [yAxis, setYAxis] = useState([]);
  const bar = <BarChart xAxis={xAxis} yAxis={yAxis} />;
  const area = <AreaChart xAxis={xAxis} yAxis={yAxis} />;
  const [charts, setCharts] = useState();
  const [barButton, setBarButton] = useState();
  const [areaButton, setAreaButton] = useState();

  function chart() {
    setXAxis([]);
    setYAxis([]);
    totalInvoice.map((i) => {
      setXAxis((prevState) => [...prevState, moment(i.date).format('ll')]);
      setYAxis((prevState) => [...prevState, i.sum]);
      return null;
    });
  }
  useEffect(() => {
    chart();
    setCharts(bar);
    setBarButton(`${styles.clicked} ${styles.buttonBar} `);
    setAreaButton(styles.areaButton);
  }, [totalInvoice]);

  return (
    <>
      <Search setSince={setSince} setUntil={setUntil}>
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
      <TotalAmount data={totalInvoice} />
      <div className={styles.colorChart}>
        {charts}
      </div>
    </>
  );
}
