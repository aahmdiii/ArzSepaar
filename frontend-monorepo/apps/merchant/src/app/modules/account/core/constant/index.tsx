import {IListTabsItem} from '@merchant/app/modules/account/core/model';

export const listTabsItem:IListTabsItem[] = [
  {
    label: 'General',
    value: 'general',
    isDisable: false,
  },
  {
    label: 'Security',
    value: 'security',
    isDisable: false,
  },
  {
    label: 'Shops',
    value: 'shops',
    isDisable: false,
  }
];


export const headerTableMemberShip = [
  {
    id: 'email',
    label: 'Email',
    textAlign: 'left'
  },
  {
    id: 'create_at',
    label: 'Created at',
    textAlign: 'left'
  },
  {
    id: 'actions',
    label: 'Actions',
    textAlign: 'right'
  },
]

export const optionMemberShipSelect = [
  {
    label: 'Disabled',
    value: 'DISABLED',
  },
  {
    label: 'View',
    value: 'VIEW',
  },
  {
    label: 'Change',
    value: 'CHANGE',
  }
]
