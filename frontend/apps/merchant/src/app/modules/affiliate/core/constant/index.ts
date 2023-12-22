import { IListTabsItem } from '@merchant/core/models';
import { IHeaderCell } from '@merchant/core/models/TableModel';
import { IReferralTableRow } from '@merchant/app/modules/affiliate/core/model';

export const listTabsItemAffiliate: IListTabsItem[] = [
  {
    label: 'tabs.dashboard',
    value: 'dashboard',
    isDisable: false,
  },
  {
    label: 'tabs.referralLink',
    value: 'referral-links',
    isDisable: false,
  },
];

export const headerTableReferral: IHeaderCell[] = [
  {
    id: '1',
    label: 'donation.name',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'affiliate.referralLink.page',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'donation.link',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'affiliate.referralLink.earnings',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'global.action',
    textAlign: 'center',
  },
];
export const headerTableReferralMobile: IHeaderCell[] = [
  {
    id: 'name',
    label: 'donation.name',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'affiliate.referralLink.page',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'global.action',
    textAlign: 'center',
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
    label: 'affiliate.referralLink.page',
    value: 'page',
  },
  {
    label: 'donation.link',
    value: 'slug',
  },
  {
    label: 'donation.name',
    value: 'name',
  },
  {
    label: 'affiliate.referralLink.modal.numberOfVisits',
    value: 'visited_count',
  },
  {
    label: 'affiliate.referralLink.modal.registrations',
    value: 'registrations_count',
  },
  {
    label: 'affiliate.referralLink.earnings',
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
