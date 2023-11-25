export interface IReferralTableRow {
  name: string;
  page: string;
  link: string;
  earnings: string;
}

export interface IReferralTableRowDto {
  name: string;
  standard_page: string;
  slug: string;
  created_at: string;
  earnings: string;
  id: string;
  modified_at: string;
  page: number;
  registrations_count: number;
  visited_count: number;

  [key: string]: string | number;
}

export type ReferralApiRequestOptions = {
  params: {
    limit?: number;
    offset?: number | null;
    email__icontains?: string;
    level?: string;
  };
  id?: string;
};

export type IncomeApiRequestOptions = {
  params: {
    limit?: number;
    offset?: number | null;
    email__icontains?: string;
    reference__icontains?: string;
    created_at__gt?: string;
    created_at__lt?: string;
  };
  id?: string;
};

export type IWithdrawalApiRequestOptions = {
  params: {
    limit?: number;
    offset?: number | null;
    reference__icontains?: string;
    address__icontains?: string;
    status?: string;
    created_at__gt?: string;
    created_at__lt?: string;
  };
  id?: string;
};

export interface IFieldCreateReferral {
  page: string;
  name: string;
  slug: string;
}

export interface ICreateModal extends IReferralModal {
  addCreateReferralLink: (value: IFieldCreateReferral) => void;
  isLoading: boolean;
}

export interface IReferralModal {
  setIsOpen: (value: boolean) => void;
  isOpen: boolean;
}

export interface IActionModal extends IReferralModal {
  referralItem: IReferralTableRowDto;
  onDeleteAction: (id: string) => void;
  isLoading: boolean;
}

export interface ITableReferral {
  setOpenAction: (e: boolean) => void;
  tableList: IReferralTableRowDto[];
  onActionTable: (data: IReferralTableRowDto) => void;
  isLoading: boolean;
}

export interface IStatsData {
  statsData?: {
    balance: number;
    total: number;
    expected: number;
    referral_count: number;
    referral_link: string;
  };
  isLoading: boolean;
}

export interface IStats {
  balance: number;
  total: number;
  expected: number;
  referral_count: number;
  referral_link: string;
}

export interface IWithdrawalHistory {
  created_at: string;
  modified_at: string;
  reference: string;
  status: string;
  amount: number;
  address: string;
  id: string;
  created_at__gt: string,
  created_at__lt: string,
}

export interface IWithdrawalData {
  address: string;
  amount: number;
  currency: {
    currency_name: string;
    currency_fee: number;
    currency_price: number;
  };
  note: string;
}

export interface IOptionItem {
  value?: string;
  label?: string;
}

export interface IAvailableCoin {
  balance: number;
  currency_name: string;
}

export interface IFilterSession {
  limit?: number;
  offset?: number;
  email?: string;
  level?: string;
  createdAtGt?: string;
  createdAtLt?: string;
}

export interface IFilterSessionWithdrawal {
  limit?: number;
  offset?: number;
  reference?: string;
  address?: string;
  status?: string;
  createAtGt?: string,
  createAtLt?: string
}

export interface IFilterSessionIncome {
  limit?: number;
  offset?: number;
  reference?: string;
  email?: string;
  createdAtGt?: string;
  createdAtLt?: string;
}

export interface IIncomes {
  reference: string;
  estimated_amount: number;
  created_at: string;
  email: string;
  id: string;
}
