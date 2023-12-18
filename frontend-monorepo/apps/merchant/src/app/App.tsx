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
import { IShopInformation } from '@merchant/core/models/dto';
import { footerText } from '@merchant/core/constant/footer';
import {useTranslation} from 'react-i18next';
import {INavItem} from '@merchant/core/models';
import Loading from '@merchant/core/components/Loading';
import ActiveShopDrawer from '@merchant/core/components/ActiveShopDrawer';

function App () {
  const { currentShop } = useShopContext();
  const { t } = useTranslation();
  const [openModalCreateShop, setOpenModalCreateShop] = useState(false);
  const [isMiniSidebar, setIsMiniSidebar] = useState(false);
  const [isOpenModalPassword, setIsOpenModalPassword] =
    useState<boolean>(false);
  const { mutate: createShopWithPassword } = useMutation(
    getShops.useCreateShop
  );
  const { mutate: getAllShops } = useMutation(getShops.useGetShops);
  const [shopsList, setShopsList] = useState<IShopInformation[]>([]);
  const getAllShop = () => {
    getAllShops(undefined, {
      onSuccess: ({ data }) => {
        setShopsList(data.results);
      },
    });
  };

  useEffect(() => {
    getAllShop();
  }, [openModalCreateShop]);

  const [ sidebarTopItems, setSidebarTopItems ] = useState<INavItem[]>([]);
  const [ sidebarBottomItems, setSidebarBottomItems ] = useState<INavItem[]>([]);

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

  const createNewShop = (name: string, password: string) => {
    createShopWithPassword(
      {
        payload: {
          password: password,
          name: name,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Success create New Shop');
          getAllShop();
          setIsOpenModalPassword(false);
        },
      }
    );
  };

  if (!currentShop) {
    return <Loading open={true} />
  }

  return (
    <Box sx={{ backgroundColor: colors.secondary['50'] }}>
      <Sidebar
        sidebarBottom={sidebarBottomItems}
        sidebarTop={sidebarTopItems}
        isShowWidget={shopsList.length > 1}
        onActionWidget={(event) => setOpenModalCreateShop(true)}
        shopName={currentShop?.name}
        onChangeSize={() => setIsMiniSidebar(!isMiniSidebar)}
        isTopScroll={true}
        logoutUrl={`${import.meta.env.VITE_AUTH}logout/`}
        linkDoc={import.meta.env.VITE_SWAGGER}
      />
      <ZionMain marginX={'auto'} isMiniSidebar={isMiniSidebar}>
        <Container sx={{ maxWidth: 'unset !important' }}>
          <Box
            display="flex"
            flexDirection="column"
            gap={4}
            sx={{ margin: { md: '0', xs: '90px 0 0 0' } }}
          >
            <Outlet />
          </Box>
        </Container>
        <Footer footerText={footerText} />
      </ZionMain>
      <ActiveShopModal
        allShops={shopsList}
        setIsCreateNewShop={() => {
          setIsOpenModalPassword(true);
        }}
        isOpenModalCreate={openModalCreateShop}
        setIsOpenModalCreate={setOpenModalCreateShop}
      />
      <ActiveShopDrawer
        allShops={shopsList}
        setIsCreateNewShop={() => {
          setIsOpenModalPassword(true);
        }}
        isOpenModalCreate={openModalCreateShop}
        setIsOpenModalCreate={setOpenModalCreateShop}
      />
      <CreateNewShop
        createShop={(name, password) => createNewShop(name, password)}
        setIsOpenModal={() => setIsOpenModalPassword(!isOpenModalPassword)}
        isOpenModal={isOpenModalPassword}
      />
    </Box>
  );
}

export default App;
