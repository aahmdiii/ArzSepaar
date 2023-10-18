import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '@support/src/app/modules/user/core/FilterSection';
import TableSection from '@support/src/app/modules/user/core/TableSection';

const User = () => {
  const list = [
    {
      a: 'parisa',
      b: 'parisa',
      c: 'parisa',
      d: 'parisa',
      e: 'parisa',
    },
  ];
  return (
    <ZionBaseCard title="Verification">
      <FilterSection/>
      <TableSection list={list}/>
    </ZionBaseCard>
  );
}

export default User;
