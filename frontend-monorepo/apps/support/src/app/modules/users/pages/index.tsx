import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '@support/src/app/modules/users/core/FilterSection';
import TableSection from '@support/src/app/modules/users/core/TableSection';

const Users = () => {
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
    <ZionBaseCard title="Users" isImage={false}>
      <FilterSection/>
      <TableSection list={list}/>
    </ZionBaseCard>
  );
}

export default Users;
