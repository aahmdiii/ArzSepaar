import React, { FC, useEffect, useState } from 'react';
import HeaderSection from '@merchant/app/modules/settings/pages/general/core/components/HeaderSection';
import DefaultCurrency from '@merchant/app/modules/settings/pages/general/core/components/DefaultCurrency';
import LastSection from '@merchant/app/modules/settings/pages/general/core/components/LastSection';
import { generalSetting } from '@merchant/app/modules/settings/pages/general/core/service';
import { useMutation } from '@tanstack/react-query';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { toast } from 'react-toastify';
import ModalEdit from '@merchant/app/modules/settings/pages/general/core/components/ModalEdit';
import { IProfile } from '@merchant/core/models/dto';
import {useTranslation} from 'react-i18next';
import SelectTimeZone from '@merchant/app/modules/settings/pages/general/core/components/SelectTimeZone';
import useTimeZones from '@merchant/app/modules/settings/pages/general/core/useTimeZones';
import moment from 'moment-timezone'
const General: FC = () => {
  const { currentShop, setCurrentShop, setProfile } = useShopContext();
  const [selectTimeZone, setSelectTimeZone] = useState('Asia/Tehran');
  const timeZones = useTimeZones();

  const {
    mutate: getProfile,
    data: profile,
    isLoading: isLoadingGetProfile,
  } = useMutation(generalSetting.useGetProfile);

  const { mutate: generateNewToken, isLoading: isLoadingGenerate } =
    useMutation(generalSetting.useGenerateNewToken);
  const { mutate: updateWithPassword, isLoading: isLoadingUpdatePassword } =
    useMutation(generalSetting.useUpdateWithPassword);

  const { mutate: updateProfile, isLoading: isLoadingUpdateProfile } =
    useMutation(generalSetting.useUpdateProfile);
  const createNewToken = () => {
    generateNewToken(
      { id: currentShop?.id },
      {
        onSuccess: ({ data }) => {
          toast.success('New token has successfully been created');
          getProfile();
        },
      }
    );
  };
  useEffect(() => {
    getProfile();
    moment()
  }, []);
  useEffect(() => {
    const selectDefault:{value: string, label: string} | any = timeZones.find(item => item.value === profile?.data.results[0].timezone)
    setSelectTimeZone(selectDefault?.value)
    }, [profile]);

  const [openModalEditName, setOpenModalEditName] = useState(false);
  const [changeWithPasswordField, setChangeWithPasswordField] = useState({
    shopName: '',
    password: '',
  });
  const [isOpenModalURL, setIsOpenModalURL] = useState(false);

  const changePassword = () => {
    updateWithPassword(
      {
        id: currentShop?.id as string,
        payload: {
          name: changeWithPasswordField.shopName,
        },
      },
      {
        onSuccess: ({ data }) => {
          setOpenModalEditName(false);
          toast.success('Success change shop name');
          setCurrentShop((prevState) => ({
            ...(prevState as IProfile),
            name: changeWithPasswordField.shopName,
          }));
        },
      }
    );
  };
  const changeCallback = () => {
    updateWithPassword(
      {
        id: currentShop?.id as string,
        payload: {
          webhook_url: changeWithPasswordField.shopName,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Create new URL');
          getProfile();
          setIsOpenModalURL(false);
        },
      }
    );
  };

  const {t} = useTranslation();

  const changeSelectTimezone = (e: string) => {
    updateProfile(
    {
      payload: {
        timezone: e as string,
      },
    },
    {
      onSuccess: ({ data }) => {
        toast.success('Change timezone successfully');
        setProfile(data)
      },
    }
  )
  }
  return (
    <>
      <HeaderSection
        callBackUrl={profile?.data.results[0].default_shop.webhook_url}
        disableChange={currentShop?.membership?.shop_settings !== 'CHANGE' && currentShop?.membership !== null}
        editName={() => setOpenModalEditName(true)}
        userName={currentShop?.name as string}
        openModalCallbackUrl={() => setIsOpenModalURL(true)}
      />
      <ModalEdit
        placeholder={t('settings.general.yourShopName')}
        title={t('settings.general.editShopName')}
        description={t('account.shops.descriptionModal')}
        isOpenModalEdit={openModalEditName}
        setIsOpenModalEdit={setOpenModalEditName}
        callbackSubmit={changePassword}
        isProcessActive={isLoadingUpdatePassword}
        setShopName={(evnet) =>
          setChangeWithPasswordField((prevState) => ({
            ...prevState,
            shopName: evnet,
          }))
        }
      />
      <ModalEdit
        isProcessActive={isLoadingUpdatePassword}
        placeholder="http://www.example.com"
        title={t('settings.general.editCallbackURL')}
        isOpenModalEdit={isOpenModalURL}
        setIsOpenModalEdit={setIsOpenModalURL}
        callbackSubmit={changeCallback}
        setShopName={(evnet) =>
          setChangeWithPasswordField((prevState) => ({
            ...prevState,
            shopName: evnet,
          }))
        }
      />
      <DefaultCurrency />
      <SelectTimeZone
        timeZones={timeZones}
        selectTimeZone={selectTimeZone}
        setSelectTimeZone={setSelectTimeZone}
        changeSelectTimezone={(e) => changeSelectTimezone(e)}
        isLoading={isLoadingUpdateProfile}
      />
      <LastSection
        isLoadingGenerate={isLoadingGenerate}
        callbackGenerate={createNewToken}
        shopId={currentShop?.id}
        hmacSecret={currentShop?.hmac_secret}
        tokenList={profile?.data.results[0].default_shop.tokens.reverse()}
        isLoading={isLoadingGetProfile}
        isDisableButton={currentShop?.membership?.shop_settings !== 'CHANGE' && currentShop?.membership !== null}
      />
    </>
  );
};

export default General;
