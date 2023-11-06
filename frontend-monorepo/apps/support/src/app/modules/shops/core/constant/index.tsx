export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const headerTable: IHeaderCell[] = [
  {id: '1', label: 'Name', textAlign: 'center'},
  {id: '1', label: 'Owner Email', textAlign: 'center'},
  {id: '2', label: 'Active', textAlign: 'center'},
  {id: '3', label: 'Created At', textAlign: 'center'},
  {id: '5', label: 'View', textAlign: 'center'},
];

export const moreList = [
  {
    label: 'Details',
    link: '/shops/details/',
  },
  {
    label: 'API Keys',
    link: '/shops/api-keys/',
  },
  {
    label: 'Create IP',
    link: '/shops/create-ips/',
  },
  {
    label: 'IPs',
    link: '/ips/',
  },
  {
    label: 'Create Wallet',
    link: '/shops/create-wallet/',
  },
  {
    label: 'Wallets',
    link: '/wallets/',
  },
  {
    label: 'Transactions',
    link: '/transactions/',
  },
];

export const headerTableCommission: IHeaderCell[] = [
  {id: '1', label: 'Currency', textAlign: 'center'},
  {id: '2', label: 'Commission paid by user', textAlign: 'center'},
  {id: '3', label: 'Fee paid by user', textAlign: 'center'},
  {id: '4', label: 'Auto convert', textAlign: 'center'},
];

export const headerTableAPIKey: IHeaderCell[] = [
  {id: '2', label: 'Key', textAlign: 'center'},
  {id: '3', label: 'Email', textAlign: 'center'},
  {id: '1', label: 'Created at', textAlign: 'center'},
];

export const status = [
  {value: '', label: 'Status'},
  {value: 'true', label: 'Active'},
  {value: 'false', label: 'Inactive'},
];

