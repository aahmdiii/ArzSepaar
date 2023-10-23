import {Back, ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import LabelValue from '../../../../../core/components/label-value';

const Details = () => {
  return (
    <Box>
      <Back link='/currencies' />
      <Divider sx={{ marginBottom: '20px' }} />
      <ZionBaseCard isImage={false} title="Details" titleSize="largeBold">
        <Box padding="20px">
          <LabelValue label="name" value="test" />
          <LabelValue label="id" value="test" />
        </Box>
      </ZionBaseCard>
    </Box>
  );
}

export default Details;
