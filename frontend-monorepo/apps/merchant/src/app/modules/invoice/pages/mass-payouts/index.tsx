import {FC} from 'react';
import {FilterContainer, ZionBaseCard} from '@new-zion/theme-ui';
import TableSubscriptions from '@merchant/src/app/modules/invoice/pages/subscribtion/components/TableSubscriptions';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';


const MassPayouts:FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <ZionBaseCard
      isLine={true}
      title="analytics.massPayouts.title"
      description="analytics.massPayouts.describe"
      moreDescription={t('analytics.massPayouts.moreDescribe')}
      callBack={() => navigate('/invoice-tools/mass-payouts/create')}
      labelButton={t('global.create')}
    >
      <FilterContainer fileName="massReport">
      </FilterContainer>
      <TableSubscriptions />
    </ZionBaseCard>
  )
}

export default MassPayouts;
