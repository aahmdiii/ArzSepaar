import React, { FC, useEffect, useState } from 'react';
import { ZionBaseCard } from '@new-zion/theme-ui';
import { useTranslation } from 'react-i18next';
import ActionModal from './components/ActionModal';
import CreateModal from './components/CreateModal';
import TableReferral from '@merchant/app/modules/affiliate/pages/referral-link/components/TableReferral';
import { affiliateService } from '@merchant/app/modules/affiliate/core/services';
import Pagination from '@mui/material/Pagination';
import { useMutation } from '@tanstack/react-query';
import { IReferralTableRowDto } from '@merchant/app/modules/affiliate/core/model';
import { toast } from 'react-toastify';
import DrawerReferral from '@merchant/app/modules/affiliate/pages/referral-link/components/DrawerReferral';
import DrawerCreate from '@merchant/app/modules/affiliate/pages/referral-link/components/DrawerCreate';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';

const ReferralLink: FC = () => {
  const { currentShop } = useShopContext();
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [referralList, setReferralList] = useState<IReferralTableRowDto[]>([]);
  const [createModal, setCreateModal] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [countPage, setCountPage] = useState(0);
  const [informationModal, setInformationModal] =
    useState<IReferralTableRowDto>({
      name: '',
      standard_page: '',
      slug: '',
      created_at: '',
      earnings: '',
      id: '',
      modified_at: '',
      page: 0,
      registrations_count: 0,
      visited_count: 0,
      default: false
    });
  const {
    mutate: getReferral,
    isLoading: isLoadingGetData,
    data,
  } = useMutation(affiliateService.useGetReferral);
  const { mutate: removeReferral, isLoading: isLoadingRemoveData } =
    useMutation(affiliateService.useDeleteReferral);
  const getReferralLink = (limit: number, offset: number) => {
    getReferral(
      {
        id: currentShop?.id,
        params: {
          limit: limit,
          offset: offset,
        },
      },
      {
        onSuccess: ({ data }) => {
          setCountPage(data.count);
          setReferralList([]);
          data.results.forEach((item: IReferralTableRowDto) => {
            setReferralList((prevState) => [
              ...prevState,
              {
                name: item.name,
                standard_page: item.standard_page,
                slug: `${import.meta.env.VITE_AUTH}ref/${item.slug}`,
                created_at: item.created_at,
                earnings: item.earnings + '$',
                id: item.id,
                modified_at: item.modified_at,
                page: item.page,
                registrations_count: item.registrations_count,
                visited_count: item.visited_count,
                link: item.slug,
                default: item.default,
              },
            ]);
          });
        },
      }
    );
  };
  const getInformationModal = (data: IReferralTableRowDto) => {
    setInformationModal(data);
  };

  const deleteReferral = (referralId: string) => {
    removeReferral(
      { id: currentShop?.id as string, referralId: referralId },
      {
        onSuccess: ({ data }) => {
          toast.success('Removed Referral link');
          getReferralLink(10, 0);
          setIsOpen(false);
        },
      }
    );
  };

  useEffect(() => {
    getReferralLink(10, 0);
  }, [currentShop]);

  const { mutate: createReferral, isLoading: isLoadingCreate } = useMutation(
    affiliateService.useCreateReferral
  );
  const addCreateReferralLink = (payload: any) => {
    createReferral(
      { id: currentShop?.id as string, body: payload },
      {
        onSuccess: ({ data }) => {
          setCreateModal(false);
          getReferralLink(10, 0);
          toast.success('Create New Referral link');
        },
      }
    );
  };

  return (
    <>
      <ZionBaseCard
        title="affiliate.referralLink.title"
        description="affiliate.referralLink.description"
        moreDescription={t('affiliate.referralLink.moreDescription')}
        labelButton={t('global.create')}
        callBack={() => setCreateModal(true)}
      >
        <TableReferral
          setOpenAction={setIsOpen}
          tableList={referralList}
          onActionTable={getInformationModal}
          isLoading={isLoadingGetData}
        />
        {data?.data.count === 0 && !isLoadingGetData && (
          <Box textAlign="left" padding="0 0 20px 20px">
            <Typography
              variant="xMedium"
              color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
            >
              {t('global.NoDataYet')}
            </Typography>
          </Box>
        )}
      </ZionBaseCard>

      {countPage > 0 && (
        <Pagination
          shape="rounded"
          count={Math.ceil(countPage / 10)}
          disabled={isLoadingGetData}
          sx={{ my: 2 }}
          page={currentPage}
          onChange={(event, page) => {
            getReferralLink(10, (page - 1) * 10);
            setCurrentPage(page);
          }}
        />
      )}
      <ActionModal
        setIsOpen={setIsOpen}
        isOpen={isOpen}
        referralItem={informationModal}
        onDeleteAction={deleteReferral}
        isLoading={isLoadingRemoveData}
      />
      <DrawerReferral
        setIsOpen={setIsOpen}
        isOpen={isOpen}
        referralItem={informationModal}
        onDeleteAction={deleteReferral}
        isLoading={isLoadingRemoveData}
      />
      <CreateModal
        setIsOpen={setCreateModal}
        isOpen={createModal}
        addCreateReferralLink={addCreateReferralLink}
        isLoading={isLoadingCreate}
      />
      <DrawerCreate
        setIsOpen={setCreateModal}
        isOpen={createModal}
        addCreateReferralLink={addCreateReferralLink}
        isLoading={isLoadingCreate}
      />
    </>
  );
};

export default ReferralLink;
