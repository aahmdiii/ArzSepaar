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

const MassPayouts: FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentShop } = useShopContext();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [informationModal, setInformationModal] = useState<IWithdrawalInfo>();
  const [massWithdrawalList, setMassWithdrawalList] = useState<
    IMassWithdrawal[]
  >([]);
  const { mutate: getMassWithdrawal, isLoading } = useMutation(
    massWithdrawal.useGetMassWithdrawal
  );

  useEffect(() => {
    getMassWithdrawal(
      { id: currentShop?.id },
      {
        onSuccess: ({ data }) => {
          setMassWithdrawalList(data.results);
        },
      }
    );
  }, []);

  return (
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
  );
};

export default MassPayouts;
