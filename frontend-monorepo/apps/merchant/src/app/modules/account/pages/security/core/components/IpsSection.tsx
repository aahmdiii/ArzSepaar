import {FC} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import IpsTable from '@merchant/app/modules/account/pages/security/core/components/IpsTable';

export interface IIpSection {
  callbackCreateIp: () => void,
  count: number,
  ipsList: {
    shop: string,
    address: string,
    status: 'Pending' | 'Active' | 'Inactive',
  }[],
  isLoading: boolean
}

const IpsSection:FC<IIpSection> = ({ ipsList, callbackCreateIp, count, isLoading }) => {
  return (
    <Box mb={2}>
      <ZionBaseCard
        title="Shop IPs"
        labelButton="Add New IP"
        isLine={true}
        callBack={callbackCreateIp}
      >
        <IpsTable ipsList={ipsList} count={count} isLoading={isLoading} />
      </ZionBaseCard>
    </Box>
  )
}

export default IpsSection;
