import { useEffect, useState, FC } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { useTranslation } from 'react-i18next';
import { IExportPDF } from './model';
import colors from '../../config/variable/colors';
import { ZionColor } from '@mui/material/styles/createPalette';
import { toast } from 'react-toastify';

const ExportPdf: FC<IExportPDF> = ({
  fileName,
  clickForDownload,
  dataForDownload,
  isLoading,
  apply,
}) => {
  const { t } = useTranslation();
  const [downloadTriggered, setDownloadTriggered] = useState(false);

  const exportPdf = (data: any) => {
    const doc = new jsPDF({
      orientation: 'l',
      unit: 'mm',
      format: 'a3',
    });
    doc.setFontSize(12);
    doc.text('', 0, 0);
    const removeExtraColumn = ['deposit_hash', 'network_token_standard', 'coin_code', 'preliminary_reference', 'preliminary_model'];
    const columns = Object.keys(data[0]).filter(
      key => !removeExtraColumn.includes(key)
    );
    const rows = data.map((item: any) => Object.values(item));
    const styles = {};
    const headStyles = {
      fillColor: colors.primary.main,
      fontSize: 10,
    };

    autoTable(doc, {
      head: [columns],
      headStyles,
      body: rows,
      styles,
      tableWidth: 'auto',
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

  const downloadPdf = (pdf: any) => {
    if (apply) {
      apply();
    }
    setDownloadTriggered(true);
    pdf(
      {},
      {
        onSuccess: (data: any) => data,
      }
    );
  };

  return (
    <Box display="flex" alignItems="center">
      <Button
        size="small"
        disableRipple
        onClick={() => downloadPdf(clickForDownload)}
        disabled={isLoading}
        sx={{
          marginRight: 2,
          color: (theme) => (theme.palette.tertiary as ZionColor)['100'],
        }}
      >
        {t('global.downloadPDF')}
      </Button>
      {isLoading && <CircularProgress size={20} />}
    </Box>
  );
};

export default ExportPdf;
