import { FC, useEffect } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { useTranslation } from 'react-i18next';
import { IExportExcel } from './model';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import { toast } from 'react-toastify';
import ExcelJS from 'exceljs';

const ExportExcel: FC<IExportExcel> = ({
 fileName,
 clickForDownload,
 isLoading,
 columnsExcel ,
 dataForDownload,
 setDataForDownloadExcel,
}) => {
  const { t } = useTranslation();
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Sheet1');
  worksheet.columns = columnsExcel;

  useEffect(() => {

    if (dataForDownload !== undefined) {
      if (dataForDownload.length > 0 && columnsExcel) {
        dataForDownload.map((item) => {
          worksheet.addRow(item);
        });
        workbook.xlsx.writeBuffer().then((buffer) => {
          const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = fileName as string;
          link.click();
          toast.success('Successfully downloaded');
        });
      } else {
        toast.error(`You don't have data`);
      }
      setDataForDownloadExcel(undefined);
    }
  }, [dataForDownload, columnsExcel]);
  return (
    <Box display="flex" alignItems="center">
      <Button
        size="small"
        disableRipple
        onClick={clickForDownload}
        disabled={isLoading}
        sx={{
          marginRight: 2,
          color: (theme) => (theme.palette.tertiary as ArzSepaarColor)['100'],
        }}
      >
        {t('global.downloadExcel')}
      </Button>
      {isLoading && <CircularProgress size={20}/>}
    </Box>
  );
};

export default ExportExcel;
