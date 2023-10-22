import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '../core/components/FilterSection';
import TableSection from '../core/components/TableSection';
import {listUser} from '../core/constant';

const Users = () => {

  return (
    <ZionBaseCard title="Users" isImage={false}>
      <FilterSection/>
      <TableSection list={listUser}/>
    </ZionBaseCard>
  );
}

export default Users;
