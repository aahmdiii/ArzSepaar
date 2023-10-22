import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '../core/components/FilterSection';
import TableSection from '../core/components/Table';
import {list} from '../core/constant';

const Sessions = () => {
  return (
    <ZionBaseCard isImage={false} title="Sessions">
      <FilterSection />
      <TableSection listSession={list} />
    </ZionBaseCard>
  );
}

export default Sessions;
