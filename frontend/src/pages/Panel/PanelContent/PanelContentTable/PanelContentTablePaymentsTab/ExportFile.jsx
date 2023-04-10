import React from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { getInvoices } from '../../../../../apis';
import styles from './ExportFile.module.scss';

export default function ExportFile({ shop, openExport, ref }) {
  const openInNewTab = (url) => {
    openExport(false);
    window.open(url, '_self');
  };

  const getData = () => getInvoices(shop.id, 9999999, 1);

  const exportPDF = async () => {
    openExport(false);
    const pdfData = await getData();
    const unit = 'pt';
    const size = 'A1'; // Use A1, A2, A3 or A4
    const orientation = 'landscape'; // portrait or landscape

    const marginLeft = 40;
    const doc = new jsPDF(orientation, unit, size);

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
      <div className={styles.itemWrapper}>
        <img src={require('../../../../../media/svg/download.svg').default} width={17} height={19} alt="" />
        <button type="button" className={styles.item} onClick={() => openInNewTab(`${document.location.origin}/self/invoices/export/`)}>
          Export (CSV)
        </button>
      </div>
      <div className={styles.itemWrapper}>
        <img src={require('../../../../../media/svg/download.svg').default} width={17} height={19} alt="" />
        <button type="button" className={styles.item} onClick={exportXlsx}>
          Export (XLSX)
        </button>
      </div>
      <div className={styles.itemWrapper}>
        <img src={require('../../../../../media/svg/download.svg').default} width={17} height={19} alt="" />
        <button type="button" className={styles.item} onClick={exportPDF}>
          Export (PDF)
        </button>
      </div>
    </div>
  );
}
