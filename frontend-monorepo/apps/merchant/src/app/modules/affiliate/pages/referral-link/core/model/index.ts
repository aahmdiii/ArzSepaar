export interface IReferralModal {
  setIsOpen: (value: boolean) => void,
  isOpen: boolean
}


export interface IReferralTableRow {
  name: string,
  page: string,
  link: string,
  earnings: string,
}
