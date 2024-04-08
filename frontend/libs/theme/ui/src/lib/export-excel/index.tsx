import { FC, useEffect } from 'react';
import { useExcelJS } from 'react-use-exceljs';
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
 isLoading,
 columnsExcel,
 dataForDownload,
 setDataForDownloadExcel,
}) => {
  const { t } = useTranslation();
  const excel = useExcelJS({
    filename: `${fileName}.xlsx`,
    worksheets: [
      {
        name: "Sheet 1",
        columns: columnsExcel,
      },
    ],
  });
  useEffect(() => {
    if (dataForDownload !== undefined) {
      if (dataForDownload.length > 0) {
        excel.download(dataForDownload).then(() => {
          toast.success('Successfully downloaded');
        });
      } else {
        toast.error(`You don't have data`);
      }
      setDataForDownloadExcel(undefined);
    }
  }, [dataForDownload]);
  return (
    <Box display="flex" alignItems="center">
      <Button
        size="small"
        disableRipple
        onClick={clickForDownload}
        disabled={isLoading}
        sx={{
          marginRight: 2,
          color: (theme) => (theme.palette.tertiary as ZionColor)['100'],
        }}
      >
        {t('global.downloadExcel')}
      </Button>
      {isLoading && <CircularProgress size={20}/>}
    </Box>
  );
};

export default ExportExcel;
