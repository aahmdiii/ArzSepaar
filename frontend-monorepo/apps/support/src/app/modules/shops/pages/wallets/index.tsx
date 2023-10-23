import Box from '@mui/material/Box';
import FilterSection from './component/FilterSection';
import {Back, ZionBaseCard} from '@new-zion/theme-ui';
import Divider from '@mui/material/Divider';
import TableSection from './component/TableSection';

const Wallets = () => {
  const listWallet = [
    {
      a: 'a',
      b: 'b',
    }
  ]
  return (
    <Box>
      <Back link="/shops" />
      <Divider sx={{ marginBottom: '20px' }} />
      <ZionBaseCard isImage={false} title="Wallets">
        <FilterSection />
        <TableSection listWallet={listWallet} />
      </ZionBaseCard>
    </Box>
  );
}

export default Wallets;
