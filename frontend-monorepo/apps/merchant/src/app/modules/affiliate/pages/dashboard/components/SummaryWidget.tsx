import {FC} from 'react';
import TopSummary from '@merchant/app/modules/affiliate/pages/dashboard/components/TopSummary';
import BottomSummary from '@merchant/app/modules/affiliate/pages/dashboard/components/BottomSummary';


const SummaryWidget:FC = () => {
  return (
    <>
      <TopSummary />
      <BottomSummary />
    </>
  )
}


export default SummaryWidget;
