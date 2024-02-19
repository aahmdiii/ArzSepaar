import Box from '@mui/material/Box';
import {FC, useEffect, useState} from 'react';
import HeaderSection from '@merchant/app/modules/account/pages/shops/components/HeaderSection';
import AddNewShopModal from '@merchant/app/modules/account/pages/shops/components/AddNewShopModal';
import CardShops from '@merchant/app/modules/account/pages/shops/components/CardShops';
import SkeletonCard from '@merchant/app/modules/account/pages/shops/components/SkeletonCard';
import { useMutation } from '@tanstack/react-query';
import { accountService } from '@merchant/app/modules/account/core/service';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { IProfile } from '@merchant/core/models/dto';
import { toast } from 'react-toastify';
import {useAllShopContext} from '@merchant/core/context/AllShopProvider';

const Shops: FC = () => {
  const [editModeForModal, setEditModalForModal] = useState(false);
  const { currentShop, setCurrentShop } = useShopContext();
  const { allShops, setAllShops } = useAllShopContext();
  const [openNewShopModal, setOpenNewShopModal] = useState<boolean>(false);
  const [shopIdForEdit, setShopIdForEdit] = useState('');
  const [updateActive, setUpdateActive] = useState({
    isActive: false,
    id: '',
  });
  const { mutate: getShops } = useMutation(accountService.useGetShops);
  const { mutate: updateDefault } = useMutation(
    accountService.useUpdateDefaultShop
  );
  const { mutate: createShop, isLoading: createShopLoading } = useMutation(accountService.useCreateShop);
  const { mutate: updateShop, isLoading: updateShopLoading } = useMutation(accountService.useUpdateShop);
  const getAllShops = () => {
    getShops(undefined, {
      onSuccess: ({ data }) => {
        setAllShops(data.results);
      },
    });
  };
  const defaultCallback = (id: string, name: string) => {
    updateDefault(
      { id: id },
      {
        onSuccess: () => {
          setCurrentShop((prevState) => ({
            ...(prevState as IProfile),
            id: id,
            name: name,
          }));
        },
      }
    );
  };

  const createShopWithPassword = (shopName: string) => {
    createShop(
      {
        payload: {
          name: shopName,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('New shop has successfully been created');
          getAllShops();
          setOpenNewShopModal(false);
        },
      }
    );
  };

  const activeShop = (id: string) => {
    updateShop(
      {
        id: id,
        payload: {
          active: updateActive.isActive,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Success change shop status');
          setAllShops((prevShops) =>
            prevShops.map((item: any) =>
              item.id === id ? { ...item, active: updateActive.isActive } : item
            )
          );
        },
      }
    );
  };

  useEffect(() => {
    if (updateActive.id) {
      activeShop(updateActive.id);
    }
  }, [updateActive.isActive]);
  const activeCallback = (id: string, isActive: boolean) => {
    setUpdateActive((prevState) => ({
      ...prevState,
      id: id,
      isActive: isActive,
    }));

    // Call activeShop here
    activeShop(id);
  };

  const updateName = (name: string) => {
    updateShop(
      {
        id: shopIdForEdit,
        payload: {
          name: name,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Success change shop name');
          setOpenNewShopModal(false);
          allShops.map((item: any) => {
            if (shopIdForEdit === (currentShop?.id as string)) {
              setCurrentShop((prevState) => ({
                ...(prevState as IProfile),
                name: name,
              }));
            }
            if (item.id === shopIdForEdit) {
              item.name = name;
            }
          });
        },
      }
    );
  };
  return (
    <Box mt={3}>
      <HeaderSection
        openModal={() => {
          setOpenNewShopModal(true);
          setEditModalForModal(false);
        }}
      />
      <Box mt={2}>
        {allShops ? (
          <>
            {allShops.map((item: any) => (
              <Box mt={2}>
                <CardShops
                  openEditModal={() => {
                    setOpenNewShopModal(true);
                    setEditModalForModal(true);
                    setShopIdForEdit(item.id);
                  }}
                  defaultCallback={() => defaultCallback(item.id, item.name)}
                  activeCallback={() => { activeCallback(item.id, !item.active)}}
                  shopName={item.name}
                  isCheckedActive={item.active}
                  isCheckedDefault={item.id === (currentShop?.id as string)}
                />
              </Box>
            ))}
          </>
        ) : (
          <SkeletonCard />
        )}

        <AddNewShopModal
          isEditModal={editModeForModal}
          editModal={(name) => updateName(name)}
          createShop={(name) =>
            createShopWithPassword(name)
          }
          isOpen={openNewShopModal}
          setIsOpen={() => setOpenNewShopModal(!openNewShopModal)}
          isLoading={editModeForModal ? updateShopLoading : createShopLoading}
        />
      </Box>
    </Box>
  );
};

export default Shops;
