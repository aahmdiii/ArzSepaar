import React from 'react';
export interface IExportExcel {
  fileName?: string,
  clickForDownload?: () => void,
  dataForDownload?: object[],
  isLoading?: boolean,
  columnsExcel: object[],
  setDataForDownloadExcel: any;
}
