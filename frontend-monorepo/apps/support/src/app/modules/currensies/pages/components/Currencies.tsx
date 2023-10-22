import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '../../core/components/FilterSection';
import TableSection from '../../core/components/TableSection';
import {list} from '../../core/constant';

const Currencies = () => {
  return (
    <ZionBaseCard isImage={false} title="Currencies">
      <FilterSection/>
      <TableSection listCurrencies={list}/>
    </ZionBaseCard>
  );
};

export default Currencies;
