import React, {createContext, FC, useContext, useEffect, useState} from 'react';
import {getShops} from '@merchant/core/services/shopApi';
import {useMutation} from '@tanstack/react-query';
import {Outlet} from 'react-router-dom';
import {IShopInformation} from '@merchant/core/models/dto';

interface ShopContextProps {
  allShops: IShopInformation[];
  setAllShops: React.Dispatch<React.SetStateAction<IShopInformation[]>>;
}

const AllShopContext = createContext<ShopContextProps | undefined>(undefined);

export const AllShopProvider: FC = () => {
  const { mutate: getAllShop } = useMutation(getShops.useGetShops);
  const [allShops, setAllShops] = useState<IShopInformation[]>([]);

  useEffect(() => {
    getAllShop(undefined, {
      onSuccess: ({ data }) => {
        setAllShops(data.results);
      },
    });
  }, []);

  return (
    <AllShopContext.Provider value={{ allShops, setAllShops }}>
      <Outlet/>
    </AllShopContext.Provider>
  );
};

export const useAllShopContext = () => {
  const context = useContext(AllShopContext);
  if (!context) {
    throw new Error('useShopContext must be used within a AllShopProvider');
  }
  return context;
};
