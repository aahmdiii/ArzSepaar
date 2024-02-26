import React, { createContext, FC, useContext, useState } from 'react';
import { IProfile } from '@merchant/core/models/dto';
import { Outlet } from 'react-router-dom';

interface ShopContextProps {
  currentShop?: IProfile | undefined;
  setCurrentShop: React.Dispatch<React.SetStateAction<IProfile | undefined>>;
  setProfile: React.Dispatch<React.SetStateAction<IProfile | undefined>>;
  profile: any
}

const ShopContext = createContext<ShopContextProps | undefined>(undefined);

export const ShopProvider: FC = () => {
  const [currentShop, setCurrentShop] = useState<IProfile | undefined>(undefined);
  const [profile, setProfile] = useState<IProfile | undefined>(undefined);

  return (
    <ShopContext.Provider value={{ currentShop, setCurrentShop, profile, setProfile }}>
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
