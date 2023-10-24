import {IHeaderCell} from '@merchant/src/core/models/TableModel';
import {ITableCommissionTableCell} from '@merchant/src/app/modules/settings/pages/payments/core/model';
import BNBLogo from '@new-zion/assets/svg/bnb.svg';

export const headerTableCommissionsSettings:IHeaderCell[] = [
  {
    label: 'Currency',
    id: '1',
    textAlign: 'left'
  },
  {
    label: 'Service commission',
    id: '2',
    textAlign: 'center'
  },
  {
    label: 'Network commission',
    id: '2',
    textAlign: 'right'
  },
]


export const TableCommissionTableCell:ITableCommissionTableCell[] = [
  {
    currencyName: 'BNB',
    currencyLogo: <BNBLogo />,
    networkCommission: true,
    serviceCommission: true
  },
  {
    currencyName: 'BNB',
    currencyLogo: <BNBLogo />,
    networkCommission: true,
    serviceCommission: true
  },
]



export const optionsSelect = [
  {
    label: 'label',
    value: '1'
  },
  {
    label: 'label2',
    value: '2'
  }
]
