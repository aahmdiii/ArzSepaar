import {ZionBaseCard} from '@new-zion/theme-ui';
import TableCommission from './TableCommission';
import {listCommission} from '../../../core/constant';

const Commission = () => {
  return (
    <ZionBaseCard isImage={false} title="Commission" titleSize="largeBold">
      <TableCommission list={listCommission} />
    </ZionBaseCard>
  );
}

export default Commission;
