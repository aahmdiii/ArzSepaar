import React, { useEffect, useState } from 'react';
import XLSX from 'xlsx';
import { Box, Button, CircularProgress } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

export default function ExportExcel({
  fileName, clickForDownload, dataForDownload, loadingDownload, apply,
}) {
  const { t } = useTranslation();
  const [downloadTriggered, setDownloadTriggered] = useState(false);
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

  useEffect(() => {
    if (dataForDownload && downloadTriggered) {
      if (dataForDownload.length > 0) exportToExcel(dataForDownload, fileName);
      else toast.error('No record found');
    }
    setDownloadTriggered(false);
  }, [dataForDownload]);

  const downloadExcel = (excel) => {
    apply();
    setDownloadTriggered(true);
    excel({}, {
      onSuccess: (data) => data,
    });
  };

  return (
    <Box display="flex" alignItems="center">
      <Button size="small" colorText="black" disableRipple onClick={() => downloadExcel(clickForDownload)} disabled={loadingDownload} sx={{ marginRight: 2 }}>
        {t('global.downloadExcel')}
      </Button>
      {loadingDownload && (
        <CircularProgress size={20} />
      )}
    </Box>
  );
}
