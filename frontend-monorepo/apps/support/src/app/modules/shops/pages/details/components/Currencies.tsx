import {ZionBaseCard} from '@new-zion/theme-ui';
import TableCommission from './TableCommission';
import {FC} from 'react';
import {ICurrenciesData} from '../../../core/model';

type CurrenciesList = {
  dataCurrencies?: ICurrenciesData[],
}
const Currencies: FC<CurrenciesList> = ({dataCurrencies}) => {
  return (
    <ZionBaseCard title="Currencies" titleSize="largeBold">
      <TableCommission list={dataCurrencies}/>
    </ZionBaseCard>
  );
}

export default Currencies;
