export const FiatStatus = [
  {
    label: 'All status',
    value: '',
  },
  {
    label: 'Pending',
    value: 'PENDING',
  },
  {
    label: 'Completed',
    value: 'COMPLETED',
  },
  {
    label: 'Refunded',
    value: 'REFUNDED',
  },
  {
    label: 'Expired',
    value: 'EXPIRED',
  },
  {
    label: 'Rejected',
    value: 'REJECTED',
  },
  {
    label: 'Under Paid',
    value: 'UNDERPAID',
  },
  {
    label: 'Overpaid',
    value: 'OVERPAID',
  },
];


export const fieldOrderFiatModal = [
  'reference',
  'status',
  'order_id',
  'order_description',
  'fee',
  'commission',
  'amount',
  'rate',
  'created_at',
  'modified_at',
  'country',
  'fixed_rate',
  'fee_paid_by_user',
  'commission_paid_by_user',
];
