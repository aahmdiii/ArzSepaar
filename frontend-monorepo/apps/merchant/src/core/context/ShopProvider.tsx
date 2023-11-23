import React, {createContext, FC, ReactNode, useContext, useEffect, useState} from 'react';
import {IProfile} from '@merchant/core/models/dto';
import {getShops} from '@merchant/core/services/shopApi';
import {useMutation} from '@tanstack/react-query';

interface ShopContextProps {
  currentShop?: IProfile | undefined;
  setCurrentShop: React.Dispatch<React.SetStateAction<IProfile | undefined>>;
}

const ShopContext = createContext<ShopContextProps | undefined>(undefined);

export interface IShopProvider {
  children: ReactNode;
}

export const ShopProvider: FC<IShopProvider> = ({ children }) => {
  const { mutate: getProfile } = useMutation(getShops.useGetProfile);
  const [currentShop, setCurrentShop] = useState<IProfile | undefined>(undefined);

  useEffect(() => {
    getProfile(undefined, {
      onSuccess: ({ data }) => {
        setCurrentShop(data.results[0].default_shop);
      },
      onError: () => {
        // eslint-disable-next-line no-restricted-globals
        location.href = `${import.meta.env.VITE_APP_AUTH}login`
      }
    });
  }, []);

  return (
    <ShopContext.Provider value={{ currentShop, setCurrentShop }}>
      {children}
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
