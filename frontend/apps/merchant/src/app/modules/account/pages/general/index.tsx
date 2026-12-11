import React, { FC, useEffect, useState } from 'react';
import { ArzSepaarBaseCard, ArzSepaarSelect } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import InformationCard from '@merchant/app/modules/account/pages/general/components/InformationCard';
import { useTranslation } from 'react-i18next';
import { accountService } from '@merchant/app/modules/account/core/service';
import { useMutation } from '@tanstack/react-query';
import MemberShipSection from '@merchant/app/modules/account/pages/general/components/MemberShipSection';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import ModalMember from '@merchant/app/modules/account/pages/general/components/ModalMember';
import Typography from '@mui/material/Typography';
import { optionMemberShipSelect } from '@merchant/app/modules/account/core/constant';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import { toast } from 'react-toastify';
import {
  IMemberShipItem,
  IMemberShipSelect,
} from '@merchant/app/modules/account/core/model';

export const MemberShipSelect: FC<IMemberShipSelect> = ({
  valueMemberSelect,
  callbackMember,
  titleMemberSelect,
}) => {
  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      pr={6}
      mt={2}
    >
      <Box>
        <Typography
          variant="smallMedium"
          color={(theme) =>
            (theme.palette.primary as ArzSepaarColor)['contrastText']
          }
          sx={{ opacity: '0.6' }}
        >
          {titleMemberSelect}
        </Typography>
      </Box>
      <Box width="60%">
        <ArzSepaarSelect
          options={optionMemberShipSelect}
          value={valueMemberSelect}
          callback={(event) => callbackMember(event as string)}
        />
      </Box>
    </Box>
  );
};

const SecurityGeneral: FC = () => {
  const { t } = useTranslation();
  const { mutate: getProfile, data: profileInformation } = useMutation(
    accountService.useGetProfile
  );
  const {
    mutate: getMemberList,
    data: memberList,
    isLoading: loadingGetLoading,
  } = useMutation(accountService.useGetMembers);
  const { mutate: createMember, isLoading: createLoading } = useMutation(accountService.useCreateMember);
  const { mutate: deleteMember } = useMutation(accountService.useDeleteMember);
  const [openModal, setOpenModal] = useState(false);
  const { currentShop } = useShopContext();

  useEffect(() => {
    getProfile();
    getMemberList({
      shopId: currentShop?.id,
      payload: {},
    });
  }, []);

  const [memberField, setMemberField] = useState({
    user: '',
    analytics: 'DISABLED',
    payments_tools: 'DISABLED',
    shop_settings: 'DISABLED',
    transactions: 'DISABLED',
    wallet: 'DISABLED',
  });
  const createNewMember = () => {
    createMember(
      {
        shopId: currentShop?.id,
        payload: memberField,
      },
      {
        onSuccess: ({ data }) => {
          toast.success('New member has created successfully');
          getMemberList({
            shopId: currentShop?.id,
            payload: {},
          });
          setOpenModal(false);
          setMemberField({
            user: '',
            analytics: 'DISABLED',
            payments_tools: 'DISABLED',
            shop_settings: 'DISABLED',
            transactions: 'DISABLED',
            wallet: 'DISABLED',
          });
        },
      }
    );
  };

  const [idMember, setId] = useState();

  const DeleteMember = () => {
    deleteMember(
      { params: { shopId: currentShop?.id, id: idMember } },
      {
        onSuccess: ({ data }) => {
          toast.success('Success delete member');
          setOpenModal(false);
          getMemberList({
            shopId: currentShop?.id,
            payload: {},
          });
        },
      }
    );
  };

  const [isEditMode, setIsEditMode] = useState<boolean>(false);

  const editUser = (event: IMemberShipItem) => {
    setIsEditMode(true);
    setOpenModal(true);
    setMemberField({
      user: event.user,
      analytics: event.analytics,
      payments_tools: event.payments_tools,
      shop_settings: event.shop_settings,
      transactions: event.transactions,
      wallet: event.wallet,
    });
  };

  useEffect(() => {
    if (!isEditMode)
      setMemberField({
        user: '',
        analytics: 'DISABLED',
        payments_tools: 'DISABLED',
        shop_settings: 'DISABLED',
        transactions: 'DISABLED',
        wallet: 'DISABLED',
      });
  }, [isEditMode, openModal]);

  return (
    <>
      <ArzSepaarBaseCard
        title={t('account.general.profile')}
        description={t('account.general.description')}
        opacity="0.6"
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
          <InformationCard
            title={t('account.general.KYCStatus')}
            informationText={profileInformation?.data.results[0].status}
          />
        </Box>
      </ArzSepaarBaseCard>
      <Box mt={2}>
        <MemberShipSection
          openEditModal={(event) => editUser(event)}
          onActionCreateMember={() => {
            setOpenModal(true);
            setIsEditMode(false);
          }}
          memberList={memberList?.data.results}
          isLoadingGetMemberList={loadingGetLoading}
          count={memberList?.data.count}
          setId={setId}
        />
      </Box>
      <ModalMember
        setEmailUpdate={(event) =>
          setMemberField((prevState) => ({
            ...prevState,
            user: event,
          }))
        }
        emailValue={memberField.user}
        isEditMode={isEditMode}
        deleteUserCallback={DeleteMember}
        title={isEditMode ? t('account.general.editTeamMember') : t('account.general.newTeamMember')}
        setIsOpen={setOpenModal}
        isOpen={openModal}
        submitModalTitle={isEditMode ? t('account.general.saveChanges') : t('account.general.inviteUser')}
        submitModalAction={createNewMember}
        descriptionModal={t('account.general.theUserYouAreAdding')}
        createLoading={createLoading}
      >
        <MemberShipSelect
          valueMemberSelect={memberField.wallet}
          callbackMember={(value) =>
            setMemberField((prevState) => ({
              ...prevState,
              wallet: value,
            }))
          }
          titleMemberSelect={t('sidebar.wallet')}
        />
        <MemberShipSelect
          valueMemberSelect={memberField.payments_tools}
          callbackMember={(value) =>
            setMemberField((prevState) => ({
              ...prevState,
              payments_tools: value,
            }))
          }
          titleMemberSelect={t('account.general.paymentsTools')}
        />
        <MemberShipSelect
          valueMemberSelect={memberField.transactions}
          callbackMember={(value) =>
            setMemberField((prevState) => ({
              ...prevState,
              transactions: value,
            }))
          }
          titleMemberSelect={t('global.Transactions')}
        />
        <MemberShipSelect
          valueMemberSelect={memberField.analytics}
          callbackMember={(value) =>
            setMemberField((prevState) => ({
              ...prevState,
              analytics: value,
            }))
          }
          titleMemberSelect={t('sidebar.analytics')}
        />
        <MemberShipSelect
          valueMemberSelect={memberField.shop_settings}
          callbackMember={(value) =>
            setMemberField((prevState) => ({
              ...prevState,
              shop_settings: value,
            }))
          }
          titleMemberSelect={t('settings.general.shopSetting')}
        />
      </ModalMember>
    </>
  );
};

export default SecurityGeneral;
