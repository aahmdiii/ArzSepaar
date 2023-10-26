import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '../../pages/shops/components/FilterSection';
import TableSection from '../../pages/shops/components/TableSection';
import {listShops} from '../../core/constant';

const Shops = () => {

  return (
    <ZionBaseCard title="Shops">
      <FilterSection/>
      <TableSection listShops={listShops}/>
    </ZionBaseCard>
  );
}

export default Shops;
