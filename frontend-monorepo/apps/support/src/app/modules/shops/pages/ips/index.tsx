import Box from '@mui/material/Box';
import FilterSection from '@support/src/app/modules/shops/pages/IPs/component/FilterSection';
import {Back, ZionBaseCard} from '@new-zion/theme-ui';
import Divider from '@mui/material/Divider';
import TableSection from '@support/src/app/modules/shops/pages/IPs/component/TableSection';

const Ips = () => {
  const listIPs = [
    {
      a: 'a',
      b: 'b',
    }
  ]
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
