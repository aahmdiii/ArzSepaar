import Box from '@mui/material/Box';
import FilterSection from './component/FilterSection';
import {Back, ZionBaseCard} from '@new-zion/theme-ui';
import Divider from '@mui/material/Divider';
import TableSection from './component/TableSection';
import {listIPs} from '../../core/constant';

const Ips = () => {

  return (
    <Box>
      <Back link="/shops" />
      <Divider sx={{ marginBottom: '20px' }} />
      <ZionBaseCard isImage={false} title="IPs">
        <FilterSection />
        <TableSection listIPs={listIPs} />
      </ZionBaseCard>
    </Box>
  );
}

export default Ips;
