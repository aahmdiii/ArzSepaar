import { Outlet } from 'react-router-dom';
import Container from '@mui/material/Container';
import { colors, Footer, Sidebar } from '@new-zion/theme-ui';
import { ZionMain } from './styled';
import Box from '@mui/material/Box';
import { sidebarBottom, sidebarTop } from '@merchant/core/constant/sidebar';
import { useEffect, useState } from 'react';
import ActiveShopModal from '@merchant/core/components/ActiveShopModal';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import CreateNewShop from '@merchant/core/components/CreateNewShop';
import { useMutation } from '@tanstack/react-query';
import { getShops } from '@merchant/core/services/shopApi';
import { toast } from 'react-toastify';
import { footerText } from '@merchant/core/constant/footer';
import { INavItem } from '@merchant/core/models';
import Loading from '@merchant/core/components/Loading';
import { useAllShopContext } from '@merchant/core/context/AllShopProvider';
import OutletIcon from '@new-zion/assets/svg/api_icon.svg?url';
import kycIcon from '@new-zion/assets/png/kyc-icon.png';

function App () {
  const { currentShop, setCurrentShop, setProfile, profile } = useShopContext();
  const [openModalCreateShop, setOpenModalCreateShop] = useState(false);
  const [isMiniSidebar, setIsMiniSidebar] = useState(false);
  const [isOpenModalPassword, setIsOpenModalPassword] =
    useState<boolean>(false);
  const { mutate: createShopWithPassword } = useMutation(
    getShops.useCreateShop
  );
  const { mutate: getAllShops } = useMutation(getShops.useGetShops);
  const { allShops, setAllShops } = useAllShopContext();

  const getAllShop = () => {
    getAllShops(undefined, {
      onSuccess: ({ data }) => {
        setAllShops(data.results);
      },
    });
  };
  const { mutate: getProfile } = useMutation(getShops.useGetProfile);

  useEffect(() => {
    getProfile(undefined, {
      onSuccess: ({ data }) => {
        setCurrentShop(data.results[0].default_shop);
        setProfile(data.results[0])
      },
    });
  }, []);


  const [sidebarTopItems, setSidebarTopItems] = useState<INavItem[]>([]);
  const [sidebarBottomItems, setSidebarBottomItems] = useState<INavItem[]>([]);

  useEffect(() => {
    let updatedSidebarTop = [...sidebarTop];
    let updatedSidebarBottom = [...sidebarBottom];
    if (currentShop?.membership !== null) {
      if (currentShop?.membership?.wallet === 'DISABLED') {
        updatedSidebarTop = updatedSidebarTop.filter(item => item.title !== 'sidebar.wallet');
      }
      if (currentShop?.membership?.payments_tools === 'DISABLED') {
        updatedSidebarTop = updatedSidebarTop.filter(item => item.title !== 'sidebar.paymentTools');
      }
      if (currentShop?.membership?.transactions === 'DISABLED') {
        updatedSidebarTop = updatedSidebarTop.filter(item => item.title !== 'sidebar.transactions');
      }
      if (currentShop?.membership?.analytics === 'DISABLED') {
        updatedSidebarTop = updatedSidebarTop.filter(item => item.title !== 'sidebar.analytics');
      }
      if (currentShop?.membership?.shop_settings === 'DISABLED') {
        updatedSidebarBottom = updatedSidebarBottom.filter(item => item.title !== 'sidebar.settings')
      }
      updatedSidebarTop = updatedSidebarTop.filter(item => item.title !== 'sidebar.affiliate');
    }
    setSidebarTopItems(updatedSidebarTop);
    setSidebarBottomItems(updatedSidebarBottom);
  }, [currentShop]);

  const createNewShop = (name: string) => {
    createShopWithPassword(
      {
        payload: {
          name: name,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('New member has created successfully');
          getAllShop();
          setIsOpenModalPassword(false);
        },
      }
    );
  };

  return (
    <>
      {currentShop ? (
        <Box sx={{ backgroundColor: colors.secondary['50'] }}>
          <Sidebar
            sidebarBottom={sidebarBottomItems}
            sidebarTop={sidebarTopItems}
            isShowWidget={allShops.length > 1}
            onActionWidget={(event) => setOpenModalCreateShop(true)}
            shopName={currentShop?.name}
            onChangeSize={() => setIsMiniSidebar(!isMiniSidebar)}
            isTopScroll={true}
            logoutUrl={`${import.meta.env.VITE_AUTH}logout/`}
            linkDoc={import.meta.env.VITE_SWAGGER}
            imageDoc={OutletIcon}
            logoutAction={() => setCurrentShop(undefined)}
            kycIcon={kycIcon}
            profile={profile?.status}
            auth={`${import.meta.env.VITE_AUTH}`}
          />
          <ZionMain marginX={'auto'} isMiniSidebar={isMiniSidebar}>
            <Container sx={{ maxWidth: 'unset !important' }}>
              <Box
                display="flex"
                flexDirection="column"
                gap={4}
                sx={{ margin: { md: '0', xs: '90px 0 0 0' } }}
              >
                <Outlet/>
              </Box>
            </Container>
            <Footer footerText={footerText}/>
          </ZionMain>
          <ActiveShopModal
            allShops={allShops}
            setIsCreateNewShop={() => {
              setIsOpenModalPassword(true);
            }}
            isOpenModalCreate={openModalCreateShop}
            setIsOpenModalCreate={setOpenModalCreateShop}
          />
          <CreateNewShop
            createShop={(name) => createNewShop(name)}
            setIsOpenModal={() => setIsOpenModalPassword(!isOpenModalPassword)}
            isOpenModal={isOpenModalPassword}
          />
        </Box>
      ) : (
        <Loading open={true} />
      )
      }
    </>
  );
}

export default App;
