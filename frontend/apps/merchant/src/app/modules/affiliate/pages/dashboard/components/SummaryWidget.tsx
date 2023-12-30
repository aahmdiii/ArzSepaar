import {FC, useEffect, useState} from 'react';
import TopSummary from '@merchant/app/modules/affiliate/pages/dashboard/components/TopSummary';
import BottomSummary from '@merchant/app/modules/affiliate/pages/dashboard/components/BottomSummary';
import {useMutation} from '@tanstack/react-query';
import {affiliateService} from '../../../core/services';
import {IStats} from '../../../core/model';
import {useShopContext} from '@merchant/core/context/ShopProvider';

const SummaryWidget: FC = () => {
  const {mutate: getStats, isLoading: loading} = useMutation(affiliateService.useGetStats);
  const {currentShop} = useShopContext();
  const [statsData, setStatsData] = useState<IStats>();
  useEffect(() => {
    getStats(
      {id: currentShop?.id, params: {limit: 10, offset: 0}},
      {
        onSuccess: ({data}) => {
          setStatsData(data);
        },
      }
    );
  }, [currentShop]);
  return (
    <>
      <TopSummary statsData={statsData} isLoading={loading}/>
      <BottomSummary statsData={statsData} isLoading={loading}/>
    </>
  )
}

export default SummaryWidget;
