import React, { createContext, FC, ReactNode, useContext, useEffect, useState } from 'react';
import { IProfile } from '@merchant/core/models/dto';
import { getShops } from '@merchant/core/services/shopApi';
import { useMutation } from '@tanstack/react-query';
import { Outlet } from 'react-router-dom';

interface ShopContextProps {
  currentShop?: IProfile | undefined;
  setCurrentShop: React.Dispatch<React.SetStateAction<IProfile | undefined>>;
  profile: any
}

const ShopContext = createContext<ShopContextProps | undefined>(undefined);

export const ShopProvider: FC = () => {
  const { mutate: getProfile } = useMutation(getShops.useGetProfile);
  const [currentShop, setCurrentShop] = useState<IProfile | undefined>(undefined);
  const [profile, setProfile] = useState<IProfile | undefined>(undefined);
  useEffect(() => {
    getProfile(undefined, {
      onSuccess: ({ data }) => {
        setCurrentShop(data.results[0].default_shop);
        setProfile(data.results[0])
      },
    });
  }, []);

  return (
    <ShopContext.Provider value={{ currentShop, setCurrentShop, profile }}>
      <Outlet/>
    </ShopContext.Provider>
  );
};

export const useShopContext = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShopContext must be used within a ShopProvider');
  }
  return context;
};
