import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import { useLocation, useNavigate } from 'react-router-dom';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { Back } from '@new-arzsepaar/theme-ui';
import { shopsApi } from '../../core/service';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { useMutation } from '@tanstack/react-query';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

const CreateIp = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const shop = location.pathname.split('/')[3];
  const { mutate: postIps, isLoading } = useMutation(shopsApi.usePostIPs);
  const [address, setAddress] = useState('');

  function SetData () {
    postIps(
      {
        shop,
        address,
      },
      {
        onSuccess: ({ data }) => {
          toast.success('IP created');
          navigate('/ips/');
        },
      }
    );
  }

  return (
    <Box>
      <Back link={-1} />
      <Divider sx={{ marginBottom: '20px' }} />
      <ArzSepaarBaseCard title="Create ip">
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

export default CreateIp;
