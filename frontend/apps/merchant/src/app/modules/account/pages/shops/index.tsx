import Box from '@mui/material/Box';
import { FC, useEffect, useState } from 'react';
import HeaderSection from '@merchant/app/modules/account/pages/shops/components/HeaderSection';
import AddNewShopModal from '@merchant/app/modules/account/pages/shops/components/AddNewShopModal';
import CardShops from '@merchant/app/modules/account/pages/shops/components/CardShops';
import SkeletonCard from '@merchant/app/modules/account/pages/shops/components/SkeletonCard';
import { useMutation } from '@tanstack/react-query';
import { accountService } from '@merchant/app/modules/account/core/service';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { IProfile } from '@merchant/core/models/dto';
import { toast } from 'react-toastify';
import PasswordModal from '@merchant/app/modules/account/pages/shops/components/PasswordModal';
import {useAllShopContext} from '@merchant/core/context/AllShopProvider';

const Shops: FC = () => {
  const [openModalPass, setOpenModalPass] = useState<boolean>(false);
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
  const { mutate: createShop } = useMutation(accountService.useCreateShop);
  const { mutate: updateShop } = useMutation(accountService.useUpdateShop);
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

  const createShopWithPassword = (shopName: string, password: string) => {
    createShop(
      {
        payload: {
          password: password,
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

  const activeCallback = (id: string, isActive: boolean) => {
    setOpenModalPass(true);
    setUpdateActive((prevState) => ({
      ...prevState,
      id: id,
      isActive: isActive,
    }));
  };

  const activeShop = (password: string) => {
    updateShop(
      {
        id: updateActive.id,
        payload: {
          password: password,
          active: updateActive.isActive,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Success change shop status');
          setOpenModalPass(false);
          allShops.map((item: any) => {
            if (item.id === updateActive.id) {
              item.active = updateActive.isActive;
            }
          });
        },
      }
    );
  };

  const updateName = (name: string, password: string) => {
    updateShop(
      {
        id: shopIdForEdit,
        payload: {
          password: password,
          name: name,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Success change shop name');
          setOpenModalPass(false);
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
                  activeCallback={() => activeCallback(item.id, !item.active)}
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
          editModal={(name, password) => updateName(name, password)}
          createShop={(name, password) =>
            createShopWithPassword(name, password)
          }
          isOpen={openNewShopModal}
          setIsOpen={() => setOpenNewShopModal(!openNewShopModal)}
        />
        <PasswordModal
          activeShop={(password) => activeShop(password)}
          isOpen={openModalPass}
          setIsOpen={setOpenModalPass}
        />
      </Box>
    </Box>
  );
};

export default Shops;
