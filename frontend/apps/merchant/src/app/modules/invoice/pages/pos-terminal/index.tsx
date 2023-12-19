import React, { FC, useEffect, useState } from 'react';
import { ZionBaseCard } from '@new-zion/theme-ui';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import TablePosTerminal from '@merchant/app/modules/invoice/pages/pos-terminal/component/TablePosTerminal';
import EditModalPos from '@merchant/app/modules/invoice/pages/pos-terminal/component/EditModalPos';
import { posTerminalService } from '@merchant/app/modules/invoice/core/service';
import { useMutation } from '@tanstack/react-query';
import DrawerPos from '@merchant/app/modules/invoice/pages/pos-terminal/component/DrawerPos';
import Pagination from '@mui/material/Pagination';
import { IPosDto } from '@merchant/app/modules/invoice/core/model';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import Box from '@mui/material/Box';
import { ZionColor } from '@mui/material/styles/createPalette';
import Typography from '@mui/material/Typography';
import CreateModalPos from '@merchant/app/modules/invoice/pages/pos-terminal/component/CreateModalPos';

const PosTerminal: FC = () => {
  const { t } = useTranslation();
  const { currentShop } = useShopContext();
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [listPos, setListPos] = useState<IPosDto[]>([]);
  const [posId, setPosId] = useState('');
  const [createModal, setCreateModal] = useState(false);
  const [isOpenEditModal, setIsOpenEditModal] = useState(false);
  const [countPage, setCountPage] = useState(0);
  const { mutate: createPos, isLoading: isLoadingCreate } = useMutation(
    posTerminalService.usePostPosTerminal
  );
  const {
    mutate: getPosLink,
    isLoading: isLoadingGetPos,
    data,
  } = useMutation(posTerminalService.useGetPosTerminal);
  const [filterPagination, setFilterPagination] = useState({
    limit: 10,
    offset: 0,
  });
  const [slug, setSlug] = useState('');
  const getPos = (offset: number, limit: number) => {
    getPosLink(
      {
        id: currentShop?.id as string,
        params: {
          limit: limit,
          offset: offset,
        },
      },
      {
        onSuccess: ({ data }) => {
          setCountPage(data.count);
          setListPos(data.results);
        },
      }
    );
  };

  const addPosLink = (event: string) => {
    createPos(
      {
        id: currentShop?.id as string,
        body: {
          slug: event,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Created New pos link!');
          setOpenModal(false);
          getPos(filterPagination.offset, 10);
        },
      }
    );
  };

  useEffect(() => {
    getPos(filterPagination.offset, 10);
  }, [filterPagination]);
  useEffect(() => {
    setSlug('');
  }, [createModal]);

  const { mutate: updateSlug, isLoading: isUpdateSlugLoading } = useMutation(
    posTerminalService.useUpdateSlug
  );
  const editModal = () => {
    updateSlug(
      {
        shopId: currentShop?.id,
        slugId: posId,
        payload: {
          slug: slug,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Success Edit Slug');
          getPos(0, 10);
          setIsOpenEditModal(false);
        },
      }
    );
  };
  return (
    <>
      <ZionBaseCard
        title="analytics.posPage.posTerminals"
        description="analytics.posPage.describe"
        moreDescription={t('analytics.posPage.moreDescribe')}
        isLine
        callBack={() => setOpenModal(true)}
        labelButton={currentShop?.membership?.payments_tools !== 'CHANGE' && currentShop?.membership !== null ? undefined : t('New Pos')}
      >
        <TablePosTerminal
          listTablePosTerminal={listPos}
          setIsOpenModal={() => setIsOpenEditModal(true)}
          setPosId={(event, id) => {
            setSlug(event);
            setPosId(id);
          }}
          isLoadingGetPos={isLoadingGetPos}
        />
        {data?.data.count === 0 && !isLoadingGetPos && (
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
      <EditModalPos
        addPos={() => editModal()}
        openEditModal={isOpenEditModal}
        setOpen={setIsOpenEditModal}
        isLoading={isUpdateSlugLoading}
        slug={slug}
        setSlug={(event) => setSlug(event)}
      />
      <CreateModalPos
        open={openModal}
        setOpen={setOpenModal}
        addPos={(slug) => addPosLink(slug)}
        isLoading={isLoadingCreate}
        slug={slug}
        setSlug={(event) => setSlug(event)}
      />
      <DrawerPos
        open={openModal}
        setOpen={setOpenModal}
        addPos={(slug) => addPosLink(slug)}
        isLoading={isLoadingCreate}
        slug={slug}
        setSlug={(event) => setSlug(event)}
      />
      {countPage !== 0 && !isLoadingGetPos && (
        <Pagination
          count={Math.ceil(countPage / 10)}
          shape="rounded"
          page={currentPage}
          sx={{ mt: 2 }}
          disabled={isLoadingGetPos}
          onChange={(event, page) => {
            setFilterPagination((prevState) => ({
              ...prevState,
              offset: (page - 1) * 10,
            }));
            setCurrentPage(page);
          }}
        />
      )}
    </>
  );
};

export default PosTerminal;
