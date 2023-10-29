import Box from '@mui/material/Box';
import {FC, useContext, useEffect, useState} from 'react';
import HeaderSection from '@merchant/app/modules/account/pages/shops/components/HeaderSection';
import AddNewShopModal from '@merchant/app/modules/account/pages/shops/components/AddNewShopModal';
import CardShops from '@merchant/app/modules/account/pages/shops/components/CardShops';
import {AllShops, Shop} from '@merchant/app/routing/PrivateRoutes';
import SkeletonCard from '@merchant/app/modules/account/pages/shops/components/SkeletonCard';

const Shops:FC = () => {
  const allShops = useContext(AllShops);
  const [openNewShopModal , setOpenNewShopModal] = useState<boolean>(false);
  const defaultCallback = () => {
    console.log('defaultCallback')
  }
  const activeCallback = () => {
    console.log('activeCallback')
  }
  return (
    <Box mt={3}>
      <HeaderSection openModal={() => setOpenNewShopModal(true)} />
      <Box mt={2}>
        {allShops ? (
          <>
            {allShops.map((item) => (
              <Box mt={2}>
                <CardShops
                  openModal={() => setOpenNewShopModal(true)}
                  defaultCallback={defaultCallback}
                  activeCallback={activeCallback}
                  shopName={item.name}
                  isCheckedActive={item.active}
                  isCheckedDefault={item.default}
                />
              </Box>
            ))}
          </>
        ) : (
          <SkeletonCard />
        )}

        <AddNewShopModal
          createShop={() => console.log('Create new Shop success')}
          isOpen={openNewShopModal}
          setIsOpen={() => setOpenNewShopModal(!openNewShopModal)}
        />
      </Box>
    </Box>
  )
}

export default Shops;
