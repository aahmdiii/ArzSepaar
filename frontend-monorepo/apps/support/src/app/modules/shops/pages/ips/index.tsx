import {useEffect, useState} from 'react';
import Box from '@mui/material/Box';
import FilterSection from './component/FilterSection';
import {Back, ZionBaseCard} from '@new-zion/theme-ui';
import Divider from '@mui/material/Divider';
import TableSection from './component/TableSection';
import {useLocation, useNavigate} from 'react-router-dom';
import {IListIPs} from '../../core/model';
import {useMutation} from '@tanstack/react-query';
import {shopsApi} from '../../core/service';

const Ips = () => {
  const [ipsData, setIpsData] = useState<IListIPs[] | undefined>();
  const location = useLocation();
  const id = location.pathname.split('/')[3];

  const {
    mutate: getIps,
  } = useMutation(shopsApi.useIpsApi);

  useEffect(() => {
    getIps(
      {id},
      {
        onSuccess: ({data}) => {
          setIpsData(data?.results);
        },
      }
    );
  }, []);
  const navigate = useNavigate();
  return (
    <Box>
      <Back link="/shops"/>
      <Divider sx={{marginBottom: '20px'}}/>
      <ZionBaseCard
        title="IPs"
        labelButton="create"
        callBack={() => navigate(`/shops/ips/${id}/create-ip`)}
      >
        <FilterSection/>
        <TableSection listIPs={ipsData}/>
      </ZionBaseCard>
    </Box>
  );
}

export default Ips;
