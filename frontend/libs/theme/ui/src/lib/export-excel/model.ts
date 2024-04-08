import React from 'react';
export interface IExportExcel {
  fileName?: string,
  clickForDownload?: () => void,
  dataForDownload?: any,
  isLoading?: boolean,
  columnsExcel: object[],
  setDataForDownloadExcel: any;
}
