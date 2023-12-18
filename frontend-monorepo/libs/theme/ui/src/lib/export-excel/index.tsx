import { useEffect, useState, FC } from 'react';
import * as XLSX from 'xlsx';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { useTranslation } from 'react-i18next';
import { IExportExcel } from './model';
import { ZionColor } from '@mui/material/styles/createPalette';
import { toast } from 'react-toastify';

const ExportExcel: FC<IExportExcel> = ({
  fileName,
  clickForDownload,
  dataForDownload,
  isLoading,
  apply,
}) => {
  const { t } = useTranslation();
  const [downloadTriggered, setDownloadTriggered] = useState(false);
  const saveAsExcelFile = (buffer: BlobPart, file: string) => {
    const dataExport = new Blob([buffer], { type: 'application/octet-stream' });
    const url = window.URL.createObjectURL(dataExport);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${file}.xlsx`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToExcel = (allData: any, filePath: string) => {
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
      if (dataForDownload.length > 0)
        exportToExcel(dataForDownload, fileName as string);
      else toast.error('No record found');
    }
    setDownloadTriggered(false);
  }, [dataForDownload]);

  const downloadExcel = (excel: any) => {
    if (apply) {
      apply();
    }
    setDownloadTriggered(true);
    excel(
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
        onClick={() => downloadExcel(clickForDownload)}
        disabled={isLoading}
        sx={{
          marginRight: 2,
          color: (theme) => (theme.palette.tertiary as ZionColor)['100'],
        }}
      >
        {t('global.downloadExcel')}
      </Button>
      {isLoading && <CircularProgress size={20} />}
    </Box>
  );
};

export default ExportExcel;
