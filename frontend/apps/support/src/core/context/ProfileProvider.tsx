import React, { createContext, FC, useContext, useEffect, useState } from 'react';
import { IProfile } from '@support/core/models';
import { getProfile } from '@support/core/services/App';
import { useMutation } from '@tanstack/react-query';
import { Outlet } from 'react-router-dom';
import { Loading } from '@new-arzsepaar/theme-ui';

interface ProfileContextProps {
  profile?: IProfile | undefined;
  setProfile: React.Dispatch<React.SetStateAction<IProfile | undefined>>;
}

const profileContext = createContext<ProfileContextProps | undefined>(undefined);

export const ProfileProvider: FC = () => {
  const { mutate: getProfiles } = useMutation(getProfile.useGetProfile);
  const [profile, setProfile] = useState<IProfile | undefined>(undefined);
  useEffect(() => {
    getProfiles(undefined, {
      onSuccess: ({ data }) => {
        setProfile(data.results[0]);
      },
    });
  }, []);
  if (!profile) {
    return <Loading open={true} />
  }
  return (
    <profileContext.Provider value={{ profile, setProfile }}>
      <Outlet/>
    </profileContext.Provider>
  );
};

export const useProfileContext = () => {
  const context = useContext(profileContext);
  if (!context) {
    throw new Error('useShopContext must be used within a ShopProvider');
  }
  return context;
};
