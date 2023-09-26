import React, { useEffect, useState } from 'react';
import { Box, Button } from '@mui/material';
import moment from 'moment/moment';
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
  const [barButton, setBarButton] = useState(true);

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
  }, [totalInvoice]);

  return (
    <>
      <Search setSince={setSince} setUntil={setUntil} setTypeUnit={setTypeUnit}>
        <Box display="flex" alignItems="center">
          <Button
            variant="text"
            onClick={() => {
              setCharts(bar);
              setBarButton(true);
            }}
            disabled={barButton}
            color={barButton ? 'primary' : 'disable'}
            sx={{
              display: 'flex',
              minWidth: '37px',
              padding: '7px',
              opacity: '1 !important',
              border: barButton ? 'none' : '1px solid #E7E8F1',
              backgroundColor: barButton ? 'lightBgColor.main' : 'white.main',
            }}
          >
            <ChartBar />
          </Button>
          <Button
            variant="text"
            color={!barButton ? 'primary' : 'disable'}
            onClick={() => {
              setCharts(area);
              setBarButton(false);
            }}
            disabled={!barButton}
            sx={{
              display: 'flex',
              minWidth: '37px',
              padding: '7px',
              marginLeft: '10px',
              opacity: '1 !important',
              border: !barButton ? 'none' : '1px solid #E7E8F1',
              backgroundColor: !barButton ? 'lightBgColor.main' : 'white.main',
            }}
          >
            <ChartArea />
          </Button>
        </Box>
      </Search>
      <TotalAmount data={totalInvoice} loading={loading} />
      <Box borderRadius="8px" sx={{ backgroundColor: 'gray400.main' }}>
        {charts}
      </Box>
    </>
  );
}
