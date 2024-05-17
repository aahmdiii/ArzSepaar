export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const headerTable: IHeaderCell[] = [
  {id: '1', label: 'Name', textAlign: 'center'},
  {id: '2', label: 'Owner Email', textAlign: 'center'},
  {id: '6', label: 'Balance', textAlign: 'center'},
  {id: '3', label: 'Active', textAlign: 'center'},
  {id: '4', label: 'Created At', textAlign: 'center'},
  {id: '5', label: 'View', textAlign: 'center'},
];

export const headerTableMobile: IHeaderCell[] = [
  {id: '1', label: 'Name', textAlign: 'center'},
  {id: '2', label: 'Owner Email', textAlign: 'center'},
  {id: '3', label: 'Created At', textAlign: 'center'},
  {id: '4', label: 'View', textAlign: 'center'},
];

export const headerTableCommission: IHeaderCell[] = [
  {id: '1', label: 'Currency', textAlign: 'center'},
  {id: '5', label: 'Balance', textAlign: 'center'},
  {id: '2', label: 'Commission paid by user', textAlign: 'center'},
  {id: '3', label: 'Fee paid by user', textAlign: 'center'},
  {id: '4', label: 'Auto convert', textAlign: 'center'},
];

export const headerTableAPIKey: IHeaderCell[] = [
  {id: '2', label: 'Key', textAlign: 'center'},
  {id: '3', label: 'Email', textAlign: 'center'},
  {id: '1', label: 'Created', textAlign: 'center'},
];

export const status = [
  {value: '', label: 'Status'},
  {value: 'true', label: 'Active'},
  {value: 'false', label: 'Inactive'},
];
