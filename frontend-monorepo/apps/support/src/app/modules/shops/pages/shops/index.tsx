import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '@support/src/app/modules/shops/pages/shops/components/FilterSection';
import TableSection from '@support/src/app/modules/shops/pages/shops/components/TableSection';
import {Outlet} from 'react-router-dom';

const Shops = () => {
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
    <ZionBaseCard title="Shops" isImage={false}>
      <FilterSection/>
      <TableSection list={list}/>
      <Outlet />
    </ZionBaseCard>
  );
}

export default Shops;
