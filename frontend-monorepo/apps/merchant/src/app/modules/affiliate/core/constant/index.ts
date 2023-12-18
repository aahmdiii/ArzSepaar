import { IListTabsItem } from '@merchant/core/models';
import { IHeaderCell } from '@merchant/core/models/TableModel';
import { IReferralTableRow } from '@merchant/app/modules/affiliate/core/model';

export const listTabsItemAffiliate: IListTabsItem[] = [
  {
    label: 'Dashboard',
    value: 'dashboard',
    isDisable: false,
  },
  {
    label: 'Referral Links',
    value: 'referral-links',
    isDisable: false,
  },
];

export const headerTableReferral: IHeaderCell[] = [
  {
    id: '1',
    label: 'Name',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Page',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'Link',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'Earnings',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'Actions',
    textAlign: 'center',
  },
];
export const headerTableReferralMobile: IHeaderCell[] = [
  {
    id: 'name',
    label: 'Name',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'Page',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'Actions',
    textAlign: 'center',
  },
];
export const referralTable: IReferralTableRow[] = [
  {
    name: 'name',
    page: 'page',
    link: 'link',
    earnings: 'earnings',
  },
];

export const optionDataReferral = [
  {
    label: 'Website',
    value: 'WEBSITE',
  },
  {
    label: 'Registration page',
    value: 'REGISTER',
  },
];

export const fieldOrderReferral = [
  {
    label: 'Page',
    value: 'page',
  },
  {
    label: 'Link',
    value: 'slug',
  },
  {
    label: 'Name',
    value: 'name',
  },
  {
    label: 'Number of visits',
    value: 'visited_count',
  },
  {
    label: 'Registrations',
    value: 'registrations_count',
  },
  {
    label: 'Earnings',
    value: 'earnings',
  },
];

export const level = [
  { value: '', label: 'All Levels' },
  { value: '1', label: 'Level 1' },
  { value: '2', label: 'Level 2' },
  { value: '3', label: 'Level 3' },
];

export const status = [
  { value: '', label: 'All Status' },
  { value: '1', label: 'Accepting' },
  { value: '2', label: 'Pending' },
  { value: '3', label: 'Confirming' },
  { value: '5', label: 'Completed' },
];
