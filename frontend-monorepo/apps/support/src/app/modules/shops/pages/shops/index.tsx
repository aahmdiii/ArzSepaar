import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '@support/src/app/modules/shops/pages/shops/components/FilterSection';
import TableSection from '@support/src/app/modules/shops/pages/shops/components/TableSection';
import {Outlet} from 'react-router-dom';
import {listShops} from '@support/src/app/modules/shops/core/constant';

const Shops = () => {

  return (
    <ZionBaseCard title="Shops" isImage={false}>
      <FilterSection/>
      <TableSection listShops={listShops}/>
      <Outlet />
    </ZionBaseCard>
  );
}

export default Shops;
