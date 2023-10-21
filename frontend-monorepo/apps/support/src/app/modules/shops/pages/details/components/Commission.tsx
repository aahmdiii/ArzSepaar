import {ZionBaseCard} from '@new-zion/theme-ui';
import TableCommission from '@support/src/app/modules/shops/pages/details/components/TableCommission';

const list = [
  {
    a: 'parisa',
    b: 'parisa',
    c: 'parisa'
  }
];

const Commission = () => {
  return (
    <ZionBaseCard isImage={false} title="Commission" titleSize="largeBold">
      <TableCommission list={list} />
    </ZionBaseCard>
  );
}

export default Commission;
