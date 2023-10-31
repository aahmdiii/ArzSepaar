import Box from '@mui/material/Box';
import FilterSection from './component/FilterSection';
import {Back, ZionBaseCard} from '@new-zion/theme-ui';
import Divider from '@mui/material/Divider';
import TableSection from './component/TableSection';
import {useNavigate} from 'react-router-dom';
import {useLocation} from 'react-router-dom';
import {useMutation} from '@tanstack/react-query';
import {shopsApi} from '@support/app/modules/shops/core/service';
import {useEffect, useState} from 'react';
import {IListWallet} from '../../core/model';

const Wallets = () => {
  const [walletsData, setWalletsData] = useState<IListWallet[] | undefined>();
  const location = useLocation();
  const id = location.pathname.split('/')[3];

  const {
    mutate: getWallets,
  } = useMutation(shopsApi.useWalletsApi);

  useEffect(() => {
    getWallets(
      {id},
      {
        onSuccess: ({data}) => {
          setWalletsData(data?.results);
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
        title="Wallets"
        labelButton="Create"
        callBack={() => navigate(`/shops/wallets/${id}/create-wallet`)}
      >
        <FilterSection/>
        <TableSection listWallet={walletsData}/>
      </ZionBaseCard>
    </Box>
  );
}

export default Wallets;
