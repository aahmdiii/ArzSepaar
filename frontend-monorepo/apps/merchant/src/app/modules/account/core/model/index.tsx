import {ReactNode} from 'react';

export interface IListTabsItem {
  label: string,
  value: string,
  isDisable: boolean,
}

export interface IMemberShipSelect {
  titleMemberSelect: string,
  valueMemberSelect: number,
  callbackMember: (event:number) => void
}

export interface IMemberShipItem {
  id: string,
  created_at: string,
  modified_at: string,
  user: string,
  shop: string,
  invoices: number,
  payments: number,
  api_keys: number,
  balances: number,
  shop_settings: number
}

export interface IMemberShipSection {
  memberList: IMemberShipItem[],
  isLoadingGetMemberList: boolean,
  count: number
  onActionCreateMember: () => void,
  openEditModal: (row:IMemberShipItem) => void
}

export interface IMemberTeamTable {
  memberShipList: IMemberShipItem[],
  count: number,
  isLoading: boolean,
  openEditModal: (row:IMemberShipItem) => void
}

export interface IModalMember {
  setIsOpen: (event:boolean) => void,
  isOpen: boolean,
  title: string,
  descriptionModal: string,
  submitModalTitle: string,
  submitModalAction: () => void,
  children: ReactNode,
  setEmailUpdate: (event:string) => void,
  deleteUserCallback: () => void,
  emailValue: string,
  isEditMode: boolean
}
