import {IHeaderCell} from '@merchant/src/core/models/TableModel';
import {ITableCommissionTableCell} from '@merchant/src/app/modules/settings/pages/payments/core/model';
import BNBLogo from '@new-zion/assets/svg/bnb.svg';
import BNBIcon from '@new-zion/assets/svg/bnb.svg';
import {ICurrencyItemBox} from '../model';

export const currencySelect = [
  {
    label: 'BNB',
    value: 'BNB',
  }
]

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

export const currencyConvertList: ICurrencyItemBox[] = [
  {
    currencyIcon: <BNBIcon />,
    currencyTitle: 'BNB'
  },
  {
    currencyIcon: <BNBIcon />,
    currencyTitle: 'BNB'
  }
]
