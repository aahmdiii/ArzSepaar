/* eslint-disable */
import React from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function ExportPdf({fileName, clickForDownload}) {

  const exportPdf = (data) => {
    const doc = new jsPDF({
      orientation: 'l',
      unit: 'mm',
      format: 'a4',
      fontSize: '14px',
    });
    doc.text('', 0, 0,);
    const columns = Object.keys(data[0]);
    const rows = data.map((item) => Object.values(item));
    let styles = {};
    let headStyles = {
      fillColor: '#65B567',
      fontSize: 10,
    };


    doc.autoTable({
      head: [columns],
      headStyles: headStyles,
      body: rows,
      styles: styles,
      columnStyles: {
        '*': {
          width: 'auto',
        },
      },
    });
    doc.save(`${fileName}.pdf`);
  };
  const downloadPdf = (pdf, fileName) => {
    pdf().then((data) => {
      if (data.length !== 0) {
        if (data.count) {
        exportPdf(data.results, fileName);
        } else {
          exportPdf(data, fileName);
        }
      }
    }).catch((error) => {
      console.log(error);
    });
  }
  return (
      <div>
        <button onClick={() => downloadPdf(clickForDownload, fileName)}>Download PDF</button>
      </div>
  );
}