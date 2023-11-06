export interface IReferralTableRow {
  name: string,
  page: string,
  link: string,
  earnings: string,
}
export interface IReferralTableRowDto {
  name: string,
  standard_page: string,
  slug: string,
  created_at: string,
  earnings: string,
  id: string,
  modified_at: string
  page: number
  registrations_count: number
  visited_count: number,
  [key: string]: string | number
}

export interface IFieldCreateReferral {
  page: number,
  name: string,
  slug: string
}

export interface ICreateModal extends IReferralModal {
  addCreateReferralLink: (value: IFieldCreateReferral) => void,
  isLoading: boolean
}

export interface IReferralModal {
  setIsOpen: (value: boolean) => void,
  isOpen: boolean,
}

export interface IActionModal extends IReferralModal {
  referralItem: IReferralTableRowDto,
  onDeleteAction: (id: string) => void,
  isLoading: boolean,
}

export interface ITableReferral {
  setOpenAction: (e: boolean) => void,
  tableList: IReferralTableRowDto[],
  onActionTable: (data: IReferralTableRowDto) => void,
  isLoading: boolean
}
