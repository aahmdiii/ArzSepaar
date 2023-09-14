import React, { useEffect, useState } from 'react';
import JSPDF from 'jspdf';
import 'jspdf-autotable';
import { Box, Button, CircularProgress } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

export default function ExportPdf({
  fileName, clickForDownload, dataForDownload, loadingDownload, apply,
}) {
  const { t } = useTranslation();
  const [downloadTriggered, setDownloadTriggered] = useState(false);
  const exportPdf = (data) => {
    const doc = new JSPDF({
      orientation: 'l',
      unit: 'mm',
      format: 'a3',
      fontSize: '12px',
    });
    doc.text('', 0, 0);
    const columns = Object.keys(data[0]);
    const rows = data.map((item) => Object.values(item));
    const styles = {};
    const headStyles = {
      fillColor: '#65B567',
      fontSize: 10,
    };

    doc.autoTable({
      head: [columns],
      headStyles,
      body: rows,
      styles,
      columnStyles: {
        '*': {
          width: 'auto',
        },
      },
    });
    doc.save(`${fileName}.pdf`);
  };
  useEffect(() => {
    if (dataForDownload && downloadTriggered) {
      if (dataForDownload.length > 0) exportPdf(dataForDownload);
      else toast.error('No record found');
    }
    setDownloadTriggered(false);
  }, [dataForDownload]);
  const downloadPdf = (pdf) => {
    apply();
    setDownloadTriggered(true);
    pdf({}, {
      onSuccess: (data) => data,
    });
  };

  return (
    <Box display="flex" alignItems="center">
      <Button size="small" colorText="black" disableRipple onClick={() => downloadPdf(clickForDownload)} disabled={loadingDownload} sx={{ marginRight: 2 }}>
        {t('global.downloadPDF')}
      </Button>
      {loadingDownload && (
        <CircularProgress size={20} />
      )}
    </Box>
  );
}
