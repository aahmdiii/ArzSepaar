/* eslint-disable */
import React from 'react';
import XLSX from 'xlsx';

export default function ExportExcel({ fileName, clickForDownload }) {
  const saveAsExcelFile = (buffer, file) => {
    const dataExport = new Blob([buffer], { type: 'application/octet-stream' });
    const url = window.URL.createObjectURL(dataExport);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${file}.xlsx`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToExcel = (allData, filePath) => {
    const worksheet = XLSX.utils.json_to_sheet(allData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });
    saveAsExcelFile(excelBuffer, filePath);
  };

  const downloadExcel = (excel, pathFile) => {
    excel().then((data) => {
      if (data.length !== 0) {
        if (data.count) {
          exportToExcel(data.results, pathFile);
        }
        exportToExcel(data, fileName);
      }
    }).catch((error) => {
      console.log(error);
    });
  }

  return (
    <div>
      <button onClick={() => downloadExcel(clickForDownload, fileName)}>Download Excel</button>
    </div>
  );
}
