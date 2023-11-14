import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { FC } from 'react';
import { IUserShopSelect } from './core/model/model';
import { UserShopContainer } from './core/style/styled';
import { useTranslation } from 'react-i18next';
import ShopIcon from '@new-zion/assets/png/shop-icon.png';

export const UserShopSelect: FC<IUserShopSelect> = ({
  shopName,
  isShow,
  isMoreOne,
}) => {
  const { t } = useTranslation();
  return (
    <UserShopContainer
      isminisidebar={isShow.toString()}
      ismoreone={isMoreOne.toString()}
      padding={1}
      borderRadius={2}
      marginTop={8}
      gap={2}
    >
      <Box border="1px solid" borderColor="secondary.600" borderRadius={1}>
        <img src={ShopIcon} alt="" width={40} height={40} />
      </Box>
      <Box display="flex" flexDirection="column">
        <Typography variant="smallMediumBold">
          {shopName}
        </Typography>
        <Typography color="success.400" variant="xxSmallMedium">
          {t('sidebar.switchShop')}
        </Typography>
      </Box>
    </UserShopContainer>
  );
};
