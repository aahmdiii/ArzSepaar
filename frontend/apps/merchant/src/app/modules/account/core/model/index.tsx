import { ReactNode } from 'react';

export interface IListTabsItem {
  label: string;
  value: string;
  isDisable: boolean;
}

export interface IMemberShipSelect {
  titleMemberSelect: string;
  valueMemberSelect: string;
  callbackMember: (event: string) => void;
}

export interface IMemberShipItem {
  affiliate_programs: string,
  analytics: string,
  created_at: string,
  id: string,
  modified_at: string,
  payments_tools: string,
  shop: string,
  shop_settings: string,
  transactions: string,
  user: string,
  wallet: string,
}

export interface IMemberShipSection {
  memberList: IMemberShipItem[];
  isLoadingGetMemberList: boolean;
  count: number;
  onActionCreateMember: () => void;
  openEditModal: (row: IMemberShipItem) => void;
  setId: any;
}

export interface IMemberTeamTable {
  memberShipList: IMemberShipItem[];
  count: number;
  isLoading: boolean;
  openEditModal: (row: IMemberShipItem) => void;
  setId: any;
}

export interface IModalMember {
  setIsOpen: (event: boolean) => void;
  isOpen: boolean;
  title: string;
  descriptionModal: string;
  submitModalTitle: string;
  submitModalAction: () => void;
  children: ReactNode;
  setEmailUpdate: (event: string) => void;
  deleteUserCallback: () => void;
  emailValue: string;
  isEditMode: boolean;
}

export type ApiRequestOptionsMassWithdrawal = {
  params: {
    limit?: number;
    offset?: number;
  };
  id?: string;
};

export type ApiRequestOptionsSubscriptions = {
  params: {
    limit?: number;
    offset?: number;
  };
  id?: string;
};

export interface DonationItem {
  slug: string;
  require_email: boolean;
  show_email: boolean;
  require_phone: boolean;
  show_phone: boolean;
  require_name: boolean;
  show_name: boolean;
  require_social_link: boolean;
  show_social_link: boolean;
}

export interface ICreateDonation {
  shopId?: string;
  payload: DonationItem;
}

export interface IEditDonationResponseItem {
  id: string;
  created_at: string;
  modified_at: string;
  shop: string;
  slug: string;
  require_email: boolean;
  show_email: boolean;
  require_phone: boolean;
  show_phone: boolean;
  require_name: boolean;
  show_name: boolean;
  require_social_link: boolean;
  show_social_link: boolean;
  visited_count: number;
  transactions_count: number;
}

export interface IPatchDonation {
  donationId: string;
  shopId: string;
  payload: DonationItem;
}
