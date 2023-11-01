import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import LabelValue from '../../../../../../core/components/label-value';
import {FC} from 'react';
import {IShopsList} from '../../../core/model';

type ShopProps = {
  dataShop: IShopsList;
}


const Shop: FC<ShopProps> = ({dataShop}) => {

  const title: Record<string, string> = {
    'id': 'id',
    'name': 'name',
    'owner_email': 'owner email',
    'created_at': 'created at',
    'active': 'active',
  }
  return (
    <ZionBaseCard title="Shop" titleSize="largeBold">
      <Box padding="20px">
        {Object.keys(title).map((key) => {
          return (
            <LabelValue key={key} label={title[key]} value={dataShop[key as keyof typeof dataShop]}/>
          )
        }
        )}
      </Box>
    </ZionBaseCard>
  )
}

export default Shop;
