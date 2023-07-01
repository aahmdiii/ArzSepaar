import React from 'react';
import PropTypes from 'prop-types';
import { jsPDF as JsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { getInvoices } from '../../../apis';
import styles from './index.module.scss';
import { COIN_STATUS, FEE_PAID_BY_USER_KEY, FIXED_RATE_KEY } from '../../../configs/consts';

export default function ExportFile({
  shop,
  openExport,
  ref,
  filterSearch,
  currencies,
}) {
  // const openInNewTab = (url) => {
  //   openExport(false);
  //   window.open(url, '_self');
  // };

  const getData = () => getInvoices(
    shop.id,
    9999999,
    1,
    COIN_STATUS[filterSearch.status],
    currencies?.find((i) => i.value === filterSearch.payment__currency)?.id,
    filterSearch.payment__address,
    filterSearch.reference,
    filterSearch.payment__transactions__transaction_hash,
    FIXED_RATE_KEY[filterSearch.payment__fixed_rate],
    FEE_PAID_BY_USER_KEY[filterSearch.payment__fee_paid_by_user],
    filterSearch.order_id,
  );

  const exportPDF = async () => {
    openExport(false);
    const pdfData = await getData();
    const unit = 'pt';
    const size = 'A1'; // Use A1, A2, A3 or A4
    const orientation = 'landscape'; // portrait or landscape

    const marginLeft = 40;
    const doc = new JsPDF(orientation, unit, size);

    doc.setFontSize(15);

    const title = shop.name;
    const headers = [
      Object.keys(pdfData?.results?.at(0)).map((k) => k),
    ];

    const data = pdfData.results.map((i) => Object.values(i).map((v) => v));

    const content = {
      startY: 50,
      head: headers,
      body: data,
    };

    doc.text(title, marginLeft, 40);
    doc.autoTable(content);
    doc.save('report.pdf');
  };

  const exportXlsx = async () => {
    openExport(false);
    const data = await getData();
    const rows = data.results.map((i) => Object.values(i).map((v) => v));
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(rows);

    XLSX.utils.book_append_sheet(workbook, worksheet, 'History');

    // customize header names
    XLSX.utils.sheet_add_aoa(worksheet, [
      Object.keys(data?.results?.at(0)).map((k) => k),
    ]);

    XLSX.writeFile(workbook, 'Report.xlsx', { compression: true });
  };
  return (
    <div className={styles.container} ref={ref}>
      {/* <div className={styles.itemWrapper}> */}
      {/*  <button */}
      {/*    type="button" */}
      {/*    className={styles.item} */}
      {/*    onClick={ */}
      {/*    () => openInNewTab(`${document.location.origin}/self/invoices/export/`) */}
      {/*    } */}
      {/*  > */}
      {/*    Download CSV */}
      {/*  </button> */}
      {/* </div> */}
      <div className={styles.itemWrapper}>
        <button type="button" className={styles.item} onClick={exportPDF}>
          Download PDF
        </button>
      </div>
      <div className={styles.itemWrapper}>
        <button type="button" className={styles.item} onClick={exportXlsx}>
          Download Excel
        </button>
      </div>
    </div>
  );
}

ExportFile.propTypes = {
  shop: PropTypes.number,
  openExport: PropTypes.func,
  ref: PropTypes.oneOfType([PropTypes.any]),
  filterSearch: PropTypes.oneOfType([PropTypes.any]),
  currencies: PropTypes.oneOfType([PropTypes.any]),
};

ExportFile.defaultProps = {
  shop: null,
  openExport: () => {},
  ref: null,
  filterSearch: null,
  currencies: null,
};
