import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import {useNavigate} from 'react-router-dom';
import LabeledValue from '@support/src/app/modules/shops/pages/details/components/LabelValue';

const Shop = () => {
  return (
    <ZionBaseCard isImage={false} title="Shop" titleSize="largeBold">
      <Box padding="20px 20px 5px 20px">
        <LabeledValue label="ID" value="5643713002"/>
        <LabeledValue label="Name" value="Zebra"/>
        <LabeledValue label="Created at" value="23.04.2020"/>
        <LabeledValue label="Default currency" value="BTC"/>
      </Box>
    </ZionBaseCard>
  )
}

export default Shop;
