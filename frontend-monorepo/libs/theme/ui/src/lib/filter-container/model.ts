import {ReactNode} from 'react';

export interface IFilterContainer {
  children?: ReactNode,
  apply?: () => void,
  fileName: string,
  dataExportExcel?: () => void,
  dataExportPdf?: () => void,
  closeFilter?: () => void,
  totalCount?: number,
  isLoadingExcel?: boolean,
  dataForDownload?: () => void,
  dataForDownloadPdf?: any,
  isLoadingPdf?: boolean,
  isLoading?: boolean,
  isExport?: boolean,
}
