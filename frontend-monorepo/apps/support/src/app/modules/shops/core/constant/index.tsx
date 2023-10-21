export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}
export const headerTable:IHeaderCell[] = [
  {id: '1', label: 'ID', textAlign: 'center'},
  {id: '2', label: 'Email', textAlign: 'center'},
  {id: '3', label: 'Full name', textAlign: 'center'},
  {id: '4', label: 'Partner status', textAlign: 'center'},
  {id: '5', label: 'View', textAlign: 'center'},
];

export const headerTableMobile:IHeaderCell[] = [
  {id: '1', label: 'ID', textAlign: 'center'},
  {id: '2', label: 'Email', textAlign: 'center'},
  {id: '3', label: 'Full name', textAlign: 'center'},
  {id: '4', label: 'View', textAlign: 'center'},
];

export const moreList = [
  {
    label: 'Details',
    link: '/shops/details',
  },
  {
    label: 'API Keys',
    link:  '/shops/api-keys',
  },
  {
    label: 'IPs',
    link: '/shops/ips',
  },
  {
    label: 'Wallets',
    link: '/shops/wallets',
  },
  {
    label: 'Transactions',
    link: '/wallet',
  },
];

export const headerTableCommission:IHeaderCell[] = [
  {id: '1', label: 'Currency', textAlign: 'center'},
  {id: '2', label: 'Commission payer', textAlign: 'center'},
  {id: '3', label: 'Type', textAlign: 'center'},
];

export const headerTableAPIKey:IHeaderCell[] = [
  {id: '1', label: 'Created at', textAlign: 'center'},
  {id: '2', label: 'Key', textAlign: 'center'},
  {id: '3', label: 'Status', textAlign: 'center'},
  {id: '4', label: 'Status date', textAlign: 'center'},
  {id: '5', label: 'Change status', textAlign: 'center'},
];

export const headerTableMobileAPIKey:IHeaderCell[] = [
  {id: '1', label: 'Created at', textAlign: 'center'},
  {id: '2', label: 'Key', textAlign: 'center'},
  {id: '3', label: 'Status', textAlign: 'center'},
];

export const headerTableWallet:IHeaderCell[] = [
  {id: '1', label: 'address', textAlign: 'center'},
  {id: '2', label: 'currency', textAlign: 'center'},
];


export const headerTableIPs:IHeaderCell[] = [
  {id: '1', label: 'address', textAlign: 'center'},
  {id: '2', label: 'status', textAlign: 'center'},
  {id: '3', label: 'action', textAlign: 'center'},
];

