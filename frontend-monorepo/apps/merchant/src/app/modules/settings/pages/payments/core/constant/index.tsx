import { IHeaderCell } from '@merchant/core/models/TableModel';

export const headerTableCommissionsSettings: IHeaderCell[] = [
  {
    label: 'Currency',
    id: '1',
    textAlign: 'left',
  },
  {
    label: 'Service commission',
    id: '2',
    textAlign: 'center',
    tooltip:
      'Lorem Ipsum is simply dummy text of the printing and typesetting industry.' +
      '           Lorem Ipsum has been the industry\'s standard dummy text ever since the 1500s,' +
      '           when an unknown printer took a galley of type and scrambled it to make a type specimen book.' +
      '           It has survived not only five centuries, but also the leap into electronic typesetting,' +
      '           remaining essentially unchanged.',
  },
  {
    label: 'Network commission',
    id: '2',
    textAlign: 'right',
    tooltip:
      'Lorem Ipsum is simply dummy text of the printing and typesetting industry.' +
      '           Lorem Ipsum has been the industry\'s standard dummy text ever since the 1500s,' +
      '           when an unknown printer took a galley of type and scrambled it to make a type specimen book.' +
      '           It has survived not only five centuries, but also the leap into electronic typesetting,' +
      '           remaining essentially unchanged.',
  },
];
export const optionsSelect = [
  {
    label: '0%',
    value: '0.00',
  },
  {
    label: '1%',
    value: '0.01',
  },
  {
    label: '2%',
    value: '0.02',
  },
  {
    label: '3%',
    value: '0.03',
  },
  {
    label: '4%',
    value: '0.04',
  },
  {
    label: '5%',
    value: '0.05',
  },
  {
    label: '6%',
    value: '0.06',
  },
  {
    label: '7%',
    value: '0.07',
  },
  {
    label: '8%',
    value: '0.08',
  },
  {
    label: '9%',
    value: '0.09',
  },
  {
    label: '100%',
    value: '0.10',
  },
];
