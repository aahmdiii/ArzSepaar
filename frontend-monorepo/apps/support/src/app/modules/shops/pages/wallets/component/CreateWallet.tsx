import { useState } from 'react';
import { Back, ZionBaseCard } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import { useLocation } from 'react-router-dom';
import Divider from '@mui/material/Divider';
import { shopsApi } from '.././../../core/service';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useMutation } from '@tanstack/react-query';

const CreateWallet = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const id = location.pathname.split('/')[3];
  const { mutate: postWallets } = useMutation(shopsApi.usePostWallets);
  const [address, setAddress] = useState('');

  function SetData () {
    postWallets(
      {
        id: id,
        body: {
          address: address,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('wallet created');
          navigate(`/shops/wallets/${id}`);
        },
      }
    );
  }

  return (
    <Box>
      <Back link={`/shops/wallets/${id}`} />
      <Divider sx={{ marginBottom: '20px' }} />
      <ZionBaseCard title="Create wallet">
        <Grid container>
          <Grid item xs={8} lg={6} padding="20px">
            <TextField
              placeholder="address"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
            />
          </Grid>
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
              create
            </Button>
          </Box>
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default CreateWallet;
