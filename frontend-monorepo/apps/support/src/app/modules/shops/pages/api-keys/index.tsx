import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from './component/FilterSection';
import TableSection from './component/TableSection';
import {Back} from '@new-zion/theme-ui';
import {listAPIKey} from '../../core/constant';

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
