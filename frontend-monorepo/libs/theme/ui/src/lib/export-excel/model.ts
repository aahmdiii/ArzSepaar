export interface IExportExcel {
  fileName?: string,
  clickForDownload?: () => void,
  dataForDownload?: any,
  isLoading?: boolean,
  apply?: () => void,
}
