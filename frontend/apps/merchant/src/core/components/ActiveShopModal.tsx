import { FC, useEffect, useState } from 'react';
import { ZionModal } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import WidgetSelectShop from '@merchant/core/components/WidgetSelectShop';
import Button from '@mui/material/Button';
import { useMutation } from '@tanstack/react-query';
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
    <ZionModal
      setIsOpen={setIsOpenModalCreate}
      isOpen={isOpenModalCreate}
      maxWidth="400px"
    >
      <Box display="flex" flexDirection="column">
        <Typography variant="regularBold">Switch shops</Typography>
        <Typography mt={2} variant="xxSmallMedium">
          Here you can switch between your shops or add a new one. You can see
          and edit your shops any time from Account settings in the menu
          section.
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
    </ZionModal>
  );
};

export default ActiveShopModal;
