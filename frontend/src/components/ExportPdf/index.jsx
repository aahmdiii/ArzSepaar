/* eslint-disable */
import React from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function ExportPdf({ listItem, fileName }) {

  const handleDownloadPDF = () => {
    const doc = new jsPDF();

    const columns = Object.keys(listItem[0]);
    const rows = listItem.map((item) => Object.values(item));

    doc.autoTable({
      head: [columns],
      body: rows,
    });

    doc.save(`${fileName}.pdf`);
  };

  return (
    <div>
      <button onClick={handleDownloadPDF}>Download PDF</button>
    </div>
  );
}
