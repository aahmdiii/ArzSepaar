import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '@support/src/app/modules/shops/pages/api-keys/component/FilterSection';
import TableSection from '@support/src/app/modules/shops/pages/api-keys/component/TableSection';
import {Back} from '@new-zion/theme-ui';

const listAPIKey = [
  {
    a: 'a',
    b: 'b',
    c: 'c',
    d: 'd',
    e: 'e',
  },
];
const APIKeys = () => {
  return (
    <Box>
      <Back link="/shops" />
      <Divider sx={{marginBottom: '20px'}}/>
      <ZionBaseCard isImage={false} title="API Key">
        <FilterSection/>
        <TableSection listAPIKey={listAPIKey}/>
      </ZionBaseCard>
    </Box>
  )
}

export default APIKeys;
