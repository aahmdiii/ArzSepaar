import {FC} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import IpsTable from '@merchant/app/modules/account/pages/security/core/components/IpsTable';
import {IIpSection} from '@merchant/app/modules/account/pages/security/core/constant';


const IpsSection:FC<IIpSection> = ({ ipsList, callbackCreateIp, deleteIps, count, isLoading }) => {
  return (
    <Box mb={2}>
      <ZionBaseCard
        title="Shop IPs"
        labelButton="Add New IP"
        isLine={true}
        callBack={callbackCreateIp}
      >
        <IpsTable deletedIps={deleteIps} ipsList={ipsList} count={count} isLoading={isLoading} />
      </ZionBaseCard>
    </Box>
  )
}

export default IpsSection;
