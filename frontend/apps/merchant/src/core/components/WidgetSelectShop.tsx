import Box from '@mui/material/Box';
import ShopIcon from '@new-zion/assets/png/shop_icon.png';
import Typography from '@mui/material/Typography';
import React, {FC} from 'react';
import {UserShopContainer} from '@merchant/core/styles';
import ArrowRightSvg from '@new-zion/assets/svg/chevron.svg';
import SvgIcon from '@mui/material/SvgIcon';
import {IProfile, IShopInformation} from '@merchant/core/models/dto';
import CircularProgress from '@mui/material/CircularProgress';

export interface IWidgetSelectShop {
  shopInfo: IShopInformation
  isDefault: boolean,
  setDefaultID: (shopId: IProfile) => void,
  isLoading: boolean,
}

const WidgetSelectShop:FC<IWidgetSelectShop> = ({ shopInfo, isDefault, setDefaultID, isLoading }) => {
  return (
    <UserShopContainer
      isDefault={isDefault.toString()}
      padding={1}
      borderRadius={2}
      marginTop={2}
      gap={2}
    >
      <Box border="1px solid" borderColor="secondary.600" borderRadius={1}>
        <img src={ShopIcon} alt="" width={40} height={40} />
      </Box>
      <Box display="flex" alignItems="center" justifyContent="space-between" width="100%" onClick={() => !isLoading && setDefaultID(shopInfo as IProfile)}>
        <Box display="flex" flexDirection="column">
          <Typography variant="smallMediumBold">
            {shopInfo.name}
          </Typography>
          <Typography color={ isDefault ? 'grey' : 'success.main' } variant="xxSmallMedium">
            {isDefault ? 'Current Shop' : 'Choose'}
          </Typography>
        </Box>
        {isLoading && <CircularProgress size={20} color="primary" />}
        {!isDefault && !isLoading &&
          <Box>
            <SvgIcon sx={{ width: '25px', height: '25px' }}>
              <ArrowRightSvg />
            </SvgIcon>
          </Box>
        }
      </Box>
    </UserShopContainer>
  )
}

export default WidgetSelectShop;
