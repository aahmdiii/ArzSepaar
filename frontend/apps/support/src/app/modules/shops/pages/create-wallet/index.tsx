import { useEffect, useState } from 'react';
import { Back, ArzSepaarBaseCard, ArzSepaarSelect } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import { useLocation } from 'react-router-dom';
import Divider from '@mui/material/Divider';
import { shopsApi } from '../../core/service';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useMutation } from '@tanstack/react-query';
import {
  IOptionSelect,
  IDataPostWallet,
} from '@support/app/modules/shops/core/model';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

const CreateWallet = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const shop = location.pathname.split('/')[3];
  const { mutate: postWallets, isLoading } = useMutation(
    shopsApi.usePostWallets
  );
  const { mutate: getCurrency } = useMutation(shopsApi.useCurrencies);
  const [data, setData] = useState<IDataPostWallet>({
    address: '',
    currency: 'XRP',
  });

  function SetData () {
    postWallets(
      {
        shop,
        address: data.address,
        currency: data.currency,
      },
      {
        onSuccess: ({ data }) => {
          toast.success('wallet created');
          navigate('/wallets');
        },
      }
    );
  }

  const [currencyList, setCurrencyList] = useState<IOptionSelect[]>([]);

  useEffect(() => {
    getCurrency(
      { id: shop },
      {
        onSuccess: ({ data }) => {
          console.log(data);
          data.results.map((item: any) => {
            setCurrencyList((prevState) => [
              ...prevState,
              {
                label: item.currency_name,
                value: item.currency_name,
              },
            ]);
          });
        },
      }
    );
  }, []);

  return (
    <Box>
      <Back link={-1} />
      <Divider sx={{ marginBottom: '20px' }} />
      <ArzSepaarBaseCard title="Create wallet">
        <Grid container>
          <Box display="flex" flexDirection="column" width="100%">
            <Grid item xs={8} lg={6} padding="20px">
              <ArzSepaarSelect
                options={currencyList}
                value={data.currency}
                callback={(event) =>
                  setData((prevState: any) => ({
                    ...prevState,
                    currency: event,
                  }))
                }
              />
            </Grid>
            <Grid item xs={8} lg={6} padding="20px">
              <TextField
                placeholder="address"
                value={data.address}
                onChange={(event) =>
                  setData((prevState: IDataPostWallet) => ({
                    ...prevState,
                    address: event.target.value,
                  }))
                }
              />
            </Grid>
          </Box>
        </Grid>
        <Box>
          <Box padding="0 0 20px 20px">
            <Button
              variant="contained"
              size="small"
              sx={{ margin: '0' }}
              onClick={() => {
                SetData();
              }}
            >
              {isLoading ? (
                <CircularProgress color="inherit" size={25} />
              ) : (
                <Typography>create</Typography>
              )}
            </Button>
          </Box>
        </Box>
      </ArzSepaarBaseCard>
    </Box>
  );
};

export default CreateWallet;
