import {ArzSepaarBaseCard} from '@new-arzsepaar/theme-ui';
import TableCommission from './TableCommission';
import {FC} from 'react';
import {ICurrenciesData} from '../../../core/model';

type CurrenciesList = {
  dataCurrencies?: ICurrenciesData[],
}
const Currencies: FC<CurrenciesList> = ({dataCurrencies}) => {
  return (
    <ArzSepaarBaseCard title="Currencies" titleSize="largeBold">
      <TableCommission list={dataCurrencies}/>
    </ArzSepaarBaseCard>
  );
}

export default Currencies;
