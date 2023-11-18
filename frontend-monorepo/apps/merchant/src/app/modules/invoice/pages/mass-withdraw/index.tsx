import React, { FC, useEffect, useState } from 'react';
import { FilterContainer, ZionBaseCard } from '@new-zion/theme-ui';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import TableSection from './components/TableSection';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { useMutation } from '@tanstack/react-query';
import { massWithdrawal } from '../../core/service';
import {
  IMassWithdrawal,
  IWithdrawalInfo,
} from '@merchant/app/modules/invoice/core/model';
import ModalReadOnlyMassWithdrawal from './components/ModalReadOnlyMssWithdrawals';
import DrawerMassWithdrawal from '@merchant/app/modules/invoice/pages/mass-withdraw/components/DrawerMassWithdrawal';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';

const MassPayouts: FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentShop } = useShopContext();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [informationModal, setInformationModal] = useState<IWithdrawalInfo>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const [massWithdrawalList, setMassWithdrawalList] = useState<
    IMassWithdrawal[]
  >([]);
  const {
    mutate: getMassWithdrawal,
    isLoading,
    data,
  } = useMutation(massWithdrawal.useGetMassWithdrawal);

  useEffect(() => {
    getMassWithdrawal(
      { id: currentShop?.id, params: { limit: 10, offset: 0 } },
      {
        onSuccess: ({ data }) => {
          setMassWithdrawalList(data.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
          }
        },
      }
    );
  }, []);

  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getMassWithdrawal(
      { id: currentShop?.id, params: { limit, offset } },
      {
        onSuccess: ({ data }) => {
          setMassWithdrawalList(data?.results);
        },
      }
    );
    setPage(newPage);
  };

  return (
    <Box>
      <ZionBaseCard
        isLine={true}
        title="analytics.massPayouts.title"
        description="analytics.massPayouts.describe"
        moreDescription={t('analytics.massPayouts.moreDescribe')}
        callBack={() => navigate('/invoice-tools/mass-withdraw/create')}
        labelButton={t('global.create')}
      >
        <FilterContainer fileName="massReport"></FilterContainer>
        <TableSection
          massWithdrawalList={massWithdrawalList}
          setInformationModal={(item) => setInformationModal(item)}
          setIsOpen={() => setIsOpen(true)}
          isLoading={isLoading}
        />
        {data?.data.count === 0 && !isLoading && (
          <Box textAlign="left" padding="0 0 20px 20px">
            <Typography
              variant="xMedium"
              color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
            >
              {t('global.NoDataYet')}
            </Typography>
          </Box>
        )}
        <ModalReadOnlyMassWithdrawal
          isLoading={isLoading}
          informationModal={informationModal}
          isOpen={isOpen}
          setIsOpen={setIsOpen}
        />
        <DrawerMassWithdrawal
          isLoading={isLoading}
          informationModal={informationModal}
          isOpen={isOpen}
          setIsOpen={setIsOpen}
        />
      </ZionBaseCard>
      {data?.data.count > 0 && !isLoading && (
        <Stack padding="10px">
          <Pagination
            count={pageCount}
            page={page}
            shape="rounded"
            onChange={handleChangePage}
            size="small"
          />
        </Stack>
      )}
    </Box>
  );
};

export default MassPayouts;
