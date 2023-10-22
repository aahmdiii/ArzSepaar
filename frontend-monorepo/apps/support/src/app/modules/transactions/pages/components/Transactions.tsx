import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '../../core/components/FilterSection';
import TableSection from '../../core/components/TableSection';
import {list} from '../../core/constant';

const Transactions = () => {
  return (
    <ZionBaseCard isImage={false} title="Transactions">
      <FilterSection/>
      <TableSection list={list}/>
    </ZionBaseCard>
  );
}

export default Transactions;
