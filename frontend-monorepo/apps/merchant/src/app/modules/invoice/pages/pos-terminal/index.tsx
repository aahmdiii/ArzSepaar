import React, {FC, useContext, useEffect, useState} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import {toast} from 'react-toastify';
import {useTranslation} from 'react-i18next';
import TablePosTerminal from '@merchant/app/modules/invoice/pages/pos-terminal/component/TablePosTerminal';
import EditModalPos from '@merchant/app/modules/invoice/pages/pos-terminal/component/EditModalPos';
import {posTerminal} from '@merchant/app/modules/invoice/core/service';
import {useMutation} from '@tanstack/react-query';
import {Shop} from '@merchant/app/routing/PrivateRoutes';
import DrawerPos from '@merchant/app/modules/invoice/pages/pos-terminal/component/DrawerPos';
import Pagination from '@mui/material/Pagination';
import {IPosDto} from '@merchant/app/modules/invoice/core/model';

const PosTerminal:FC = () => {
  const { t } = useTranslation();
  const shopInfo = useContext(Shop);
  const [ openModal, setOpenModal ] = useState<boolean>(false);
  const [ currentPage, setCurrentPage ] = useState(1);
  const [ listPos, setListPos ] = useState<IPosDto[]>([])
  const [ countPage, setCountPage ] = useState(0);
  const { mutate: createPos, isLoading: isLoadingCreate } = useMutation(posTerminal.usePostPosTerminal);
  const { mutate: getPosLink, isLoading: isLoadingGetPos } = useMutation(posTerminal.useGetPosTerminal);
  const [ slug, setSlug ] = useState('');
  const addPosLink = (event: string) => {
    createPos({
      id: shopInfo?.id as string,
      body: {
        slug: event
      }
    }, {
      onSuccess: ({data}) => {
        toast.success('Created New pos link!')
        setOpenModal(false);
      }
    })
  }
  const getPos = (offset: number, limit:number) => {
    getPosLink({ id: shopInfo?.id as string, params: {
      limit: limit,
      offset: offset
    } }, {
      onSuccess: ({ data }) => {
        setCountPage(data.count);
        setListPos(data.results);
      }
    })
  }

  useEffect(() => {
    getPos(0, 10);
  }, []);

  return (
    <>
      <ZionBaseCard
        title="analytics.posPage.title"
        description="analytics.posPage.describe"
        moreDescription={t('analytics.posPage.moreDescribe')}
        isLine
        callBack={() => setOpenModal(true)}
        labelButton="New POS"
      >
        <TablePosTerminal setIsOpenModal={() => setOpenModal(true)} listTablePosTerminal={listPos} />
      </ZionBaseCard>
      <EditModalPos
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
      {countPage >= 0 &&
        <Pagination
          count={Math.ceil(countPage / 10)}
          shape="rounded"
          page={currentPage}
          sx={{ mt: 2}}
          disabled={isLoadingGetPos}
          onChange={(event, page) => {
            getPos((page - 1) * 10, 10);
            setCurrentPage(page);
          }}
        />
      }
    </>
  )
}

export default PosTerminal;
