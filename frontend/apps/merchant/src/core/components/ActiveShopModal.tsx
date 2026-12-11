import { FC, useEffect, useState } from 'react';
import { ArzSepaarModal } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import WidgetSelectShop from '@merchant/core/components/WidgetSelectShop';
import Button from '@mui/material/Button';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getShops } from '@merchant/core/services/shopApi';
import { IProfile, IShopInformation } from '@merchant/core/models/dto';
import { useShopContext } from '@merchant/core/context/ShopProvider';

export interface IActiveShopModal {
  isOpenModalCreate: boolean;
  setIsOpenModalCreate: (event: boolean) => void;
  setIsCreateNewShop: () => void;
  allShops: IShopInformation[];
}

const ActiveShopModal: FC<IActiveShopModal> = ({
  isOpenModalCreate,
  setIsOpenModalCreate,
  setIsCreateNewShop,
  allShops,
}) => {
  const { t } = useTranslation();
  const { currentShop, setCurrentShop } = useShopContext();
  const { mutate: updateDefaultShop, isLoading: isLoadingUpdateDefaultShop } =
    useMutation(getShops.useUpdateShopActive);
  const [targetShop, setTargetShop] = useState('');
  const changeDefault = (shop: IProfile) => {
    setTargetShop(shop.id);
    updateDefaultShop(
      { id: shop.id },
      {
        onSuccess: ({ data }) => {
          setCurrentShop(shop);
        },
      }
    );
  };
  const [boxHeight, setBoxHeight] = useState('auto');
  useEffect(() => {
    if (allShops.length > 5) {
      setBoxHeight('300px');
    } else {
      setBoxHeight('auto');
    }
  }, [allShops]);
  return (
    <ArzSepaarModal
      setIsOpen={setIsOpenModalCreate}
      isOpen={isOpenModalCreate}
      maxWidth="400px"
    >
      <Box display="flex" flexDirection="column">
        <Typography variant="regularBold">{t('sidebar.switchShop')}</Typography>
        <Typography mt={2} variant="xxSmallMedium">
          {t('sidebar.modalDescription')}
        </Typography>
      </Box>
      <Box
        display="flex"
        justifyContent="center"
        flexDirection="column"
        marginX="auto"
        marginTop={2}
        gap={1}
        px={2}
      >
        <Box height={boxHeight} sx={{ overflowY: 'scroll',
          '&::-webkit-scrollbar': {
            display: 'none',
          }}}>
          {allShops.map((item, index) => (
            <WidgetSelectShop
              isLoading={item.id === targetShop && isLoadingUpdateDefaultShop}
              isDefault={item.id === currentShop?.id}
              shopInfo={item}
              setDefaultID={(shop) => changeDefault(shop)}
              key={index}
            />
          ))}
        </Box>
        <Box>
          <Button variant="outlined" onClick={setIsCreateNewShop}>
            Add new shop
          </Button>
        </Box>
      </Box>
    </ArzSepaarModal>
  );
};

export default ActiveShopModal;
