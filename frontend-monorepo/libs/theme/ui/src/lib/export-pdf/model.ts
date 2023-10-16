export interface IExportPDF {
  fileName?: string,
  clickForDownload?: () => void,
  dataForDownload?: any,
  isLoading?: boolean,
  apply?: () => void,
}
