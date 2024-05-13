import React, { ReactNode } from 'react';

export interface IFilterContainer {
  setDataForDownloadExcel?: React.Dispatch<React.SetStateAction<any>>;
  children?: ReactNode;
  apply?: () => void;
  applyPdf?: () => void;
  fileName?: string;
  dataExportExcel?: () => void;
  dataExportPdf?: () => void;
  closeFilter?: () => void;
  totalCount?: number;
  isLoadingExcel?: boolean;
  dataForDownloadPdf?: any;
  isLoadingPdf?: boolean;
  isLoading?: boolean;
  isExport?: boolean;
  columnsExcel?: object[],
  dataForDownloadExcel?: any,
  isLine?: boolean
}
