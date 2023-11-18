import React, {FC, useEffect, useState} from 'react';
import {ZionBaseCard, ZionSelect} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import InformationCard from '@merchant/app/modules/account/pages/general/components/InformationCard';
import { useTranslation } from 'react-i18next';
import { accountService } from '@merchant/app/modules/account/core/service';
import { useMutation } from '@tanstack/react-query';
import MemberShipSection from '@merchant/app/modules/account/pages/general/components/MemberShipSection';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import ModalMember from '@merchant/app/modules/account/pages/general/components/ModalMember';
import Typography from '@mui/material/Typography';
import {optionMemberShipSelect} from '@merchant/app/modules/account/core/constant';
import {ZionColor} from '@mui/material/styles/createPalette';
import {toast} from 'react-toastify';
import {IMemberShipItem, IMemberShipSelect} from '@merchant/app/modules/account/core/model';

export const MemberShipSelect:FC<IMemberShipSelect> = ({valueMemberSelect, callbackMember, titleMemberSelect}) => {
  return (
    <Box display="flex" alignItems="center" justifyContent="space-between" pr={6} mt={2}>
      <Box>
        <Typography
          variant="smallMedium"
          color={(theme) =>
            (theme.palette.primary as ZionColor)['contrastText']
          }
          sx={{opacity: '0.6'}}
        >
          {titleMemberSelect}
        </Typography>
      </Box>
      <Box width="60%">
        <ZionSelect options={optionMemberShipSelect} value={valueMemberSelect} callback={(event) => callbackMember(event as number)} />
      </Box>
    </Box>
  )
}

const SecurityGeneral: FC = () => {
  const { t } = useTranslation();
  const { mutate: getProfile, data: profileInformation } = useMutation(
    accountService.useGetProfile
  );
  const {
    mutate: getMemberList,
    data: memberList,
    isLoading: loadingGetLoading
  } = useMutation(
    accountService.useGetMembers
  );  const {
    mutate: createMember,
  } = useMutation(
    accountService.useCreateMember
  );
  const [openModal, setOpenModal] = useState(false);
  const { currentShop } = useShopContext();

  useEffect(() => {
    getProfile();
    getMemberList({
      shopId: currentShop?.id,
      payload: {}
    });
  }, []);

  const [memberField, setMemberField] = useState({
    user: '',
    invoices: 1,
    payments: 1,
    api_keys: 1,
    balances: 1,
    shop_settings: 1
  })
  const createNewMember = () => {
    createMember({
      shopId: currentShop?.id,
      payload: memberField
    }, {
      onSuccess: ({data}) => {
        toast.success('Success create new member');
        getMemberList({
          shopId: currentShop?.id,
          payload: {}
        });
        setOpenModal(false);
        setMemberField({
          user: '',
          invoices: 1,
          payments: 1,
          api_keys: 1,
          balances: 1,
          shop_settings: 1
        });
      }
    })
  }

  const [ isEditMode, setIsEditMode ] = useState<boolean>(false);

  const editUser = (event:IMemberShipItem) => {
    setIsEditMode(true);
    setOpenModal(true);
    setMemberField({
      user: event.user,
      shop_settings: event.shop_settings,
      balances: event.balances,
      api_keys: event.api_keys,
      payments: event.payments,
      invoices: event.invoices
    })
  }

  useEffect(() => {
    if (!isEditMode)
      setMemberField({
        user: '',
        invoices: 1,
        payments: 1,
        api_keys: 1,
        balances: 1,
        shop_settings: 1
      })
  }, [isEditMode]);

  return (
    <>
      <ZionBaseCard
        title="Profile"
        description={t('account.general.description')}
      >
        <Box padding={3} paddingTop={0}>
          <InformationCard
            title={t('global.yourName')}
            informationText={
              profileInformation?.data.results[0].first_name +
              profileInformation?.data.results[0].last_name
            }
          />
          <InformationCard
            title={t('global.company')}
            informationText={profileInformation?.data.results[0].company}
          />
          <InformationCard
            title={t('global.email')}
            informationText={profileInformation?.data.results[0].email}
          />
          <InformationCard
            title={t('global.phoneNumber')}
            informationText={profileInformation?.data.results[0].phone}
          />
        </Box>
      </ZionBaseCard>
      <Box mt={2}>
        <MemberShipSection
          openEditModal={(event) => editUser(event)}
          onActionCreateMember={() => {
            setOpenModal(true);
            setIsEditMode(false)
          }}
          memberList={memberList?.data.results}
          isLoadingGetMemberList={loadingGetLoading}
          count={memberList?.data.count}
        />
      </Box>
      <ModalMember
        setEmailUpdate={(event) => setMemberField(prevState => ({
          ...prevState,
          user: event
        }))}
        emailValue={memberField.user}
        isEditMode={isEditMode}
        deleteUserCallback={() => console.log('Edit')}
        title="New team Member"
        setIsOpen={setOpenModal}
        isOpen={openModal}
        submitModalTitle={isEditMode ? 'Save Changes' : 'Invite User'}
        submitModalAction={createNewMember}
        descriptionModal="The user you are adding must have Zion account"
      >
        <MemberShipSelect
          valueMemberSelect={memberField.invoices}
          callbackMember={(value) => setMemberField(prevState => ({
            ...prevState,
            invoices: value
          }))}
          titleMemberSelect="Invoice"
        />
        <MemberShipSelect
          valueMemberSelect={memberField.payments}
          callbackMember={(value) => setMemberField(prevState => ({
            ...prevState,
            payments: value
          }))}
          titleMemberSelect="Payments"
        />
        {/* <MemberShipSelect valueMemberSelect={1} callbackMember={(value) => console.log(value)} titleMemberSelect="Purchases" />*/}
        <MemberShipSelect
          valueMemberSelect={memberField.api_keys}
          callbackMember={(value) => setMemberField(prevState => ({
            ...prevState,
            api_keys: value
          }))}
          titleMemberSelect="API keys"
        />
        <MemberShipSelect
          valueMemberSelect={memberField.balances}
          callbackMember={(value) => setMemberField(prevState => ({
            ...prevState,
            balances: value
          }))}
          titleMemberSelect="Balances"
        />
        <MemberShipSelect
          valueMemberSelect={memberField.shop_settings}
          callbackMember={(value) => setMemberField(prevState => ({
            ...prevState,
            shop_settings: value
          }))}
          titleMemberSelect="Shop settings" />
      </ModalMember>
    </>
  );
};

export default SecurityGeneral;
