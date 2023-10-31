import { ZionBaseCard } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import { useLocation, useNavigate } from 'react-router-dom';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { Back } from '@new-zion/theme-ui';
import { shopsApi } from '../../../core/service';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { useMutation } from '@tanstack/react-query';

const CreateIp = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const id = location.pathname.split('/')[3];
  const { mutate: postIps } = useMutation(shopsApi.usePostIPs);
  const [address, setAddress] = useState('');

  function SetData () {
    postIps(
      {
        id: id,
        body: {
          address: address,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('IP created');
          navigate(`/shops/ips/${id}`);
        },
      }
    );
  }

  return (
    <Box>
      <Back link={`/shops/ips/${id}`} />
      <Divider sx={{ marginBottom: '20px' }} />
      <ZionBaseCard title="Create ip">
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

export default CreateIp;
