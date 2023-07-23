import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  InputAdornment,
  TextField,
  Checkbox,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { IoMdSearch } from 'react-icons/io';
import { ContentPage } from '../../../components/Content';
import ToggleSwitch from '../../Panel/PanelContent/ToggleSwitch';
import Modals from '../../Panel/Modal';
import { FIXED_RATE } from '../../../configs/consts';
import CustomSelect from '../../../components/CustomSelect';

const CoinsStyle = styled('div')(() => ({
  width: '95%',
  backgroundColor: '#F8FAFC',
  padding: '3px 13px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
}));

export default function HedgeFund() {
  const [status, setStatus] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  return (
    <ContentPage sx={{ mt: 3, paddingBottom: '15px' }}>
      <Box padding="15px 15px 0 15px">
        <Box display="flex" flexDirection="column">
          <Typography variant="xLarge" color="grayText.primary">
            Hedge fund
          </Typography>
          <Typography variant="smallMedium" color="grayText.secondary" marginTop="10px" lineHeight="25px">
            When hedging is on your incoming coins will be automatically
            converted to the one you&apos;ve chosen.
            If hedging is off all your earning will stay in those currencies
            they&apos;ve been received.
            <Typography variant="smallSemiBold" color="greenBtn.main">
              &nbsp;
              Learn more about hedge fund.
            </Typography>
          </Typography>
          <Box display="flex" alignItems="center" marginTop="10px">
            {status === true
              ? <Typography color="grayText.alpha" variant="smallSemiBold" marginRight="10px">On</Typography>
              : <Typography color="grayText.alpha" variant="smallSemiBold" marginRight="10px">Off</Typography>}
            <ToggleSwitch
              onClick={() => setStatus(!status)}
              checked={status}
              item={status}
              id={Math.random()}
            />
          </Box>
        </Box>
        <Box marginTop="30px" display="flex" flexDirection="column">
          <Typography variant="largeBold" color="grayText.primary">
            Hedging amount
          </Typography>
          <Typography variant="smallMedium" color="grayText.secondary" marginTop="5px">
            Choose amount for hedging
          </Typography>
          <Typography variant="xLarge" color="grayText.beta" marginTop="5px">
            0
            <Typography variant="xLargeMedium" marginLeft="5px">$</Typography>
          </Typography>
        </Box>
        <Box marginTop="20px" display="flex" flexDirection="column">
          <Typography variant="largeBold" color="grayText.primary">
            Hedge fund currency
          </Typography>
          <Typography variant="smallMedium" color="grayText.secondary" marginTop="5px">
            Choose what currency will be used for hedge fund and what coins will be converted
          </Typography>
          <Box
            style={{
              width: '50px',
              height: '10px',
              backgroundColor: '#D2D3D7',
              borderRadius: '8px',
              marginTop: '5px',
            }}
          />
        </Box>
        <Box marginTop="20px" display="flex" flexDirection="column">
          <Typography variant="largeBold" color="grayText.primary">
            Your coins to exchange
          </Typography>
          <Typography variant="smallMedium" color="grayText.secondary" marginTop="5px">
            Choose coins to be converted
          </Typography>
          <Box
            style={{
              width: '50px',
              height: '10px',
              backgroundColor: '#D2D3D7',
              borderRadius: '8px',
              marginTop: '5px',
            }}
          />
        </Box>
      </Box>
      <Button variant="text" colorText="green" onClick={() => setOpenModal(true)} disabled={!status}>
        <Typography variant="smallMedium">
          Edit
        </Typography>
      </Button>
      {
        openModal && (
          <Modals
            setModalOpen={setOpenModal}
            open={openModal}
            handleClose={() => setOpenModal(false)}
            minWidth="800px"
            maxWidth="1000px"
          >
            <Box>
              <Box display="flex" flexDirection="column">
                <Typography variant="xLarge" color="grayText.primary">
                  Hedge fund settings
                </Typography>
                <Typography variant="smallMedium" color="grayText.secondary">
                  Choose what currency will be used for hedge fund and what coins will be exchanged
                </Typography>
              </Box>
              <Box marginTop="20px">
                <Typography variant="largeBold" color="grayText.primary">
                  Choose hedge fund cryptocurrency
                </Typography>
                <Box width="30%" marginTop="10px">
                  <CustomSelect value="" options={FIXED_RATE} />
                </Box>
              </Box>
              <Box marginTop="20px">
                <Typography variant="largeBold" color="grayText.primary">
                  Choose coins to exchange
                </Typography>
                <Box width="50%" marginTop="10px" sx={{ backgroundColor: '#F3F4F6', borderRadius: '8px' }}>
                  <TextField
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start"><IoMdSearch style={{ fontSize: '22px', fontWeight: '600', color: '#94A3B8' }} /></InputAdornment>
                      ),
                    }}
                    placeholder="BTC, ETC, USDT..."
                  />
                </Box>
              </Box>
              <Box marginTop="20px">
                <CoinsStyle>
                  <Typography color="grayText.secondary" variant="xxSmallMedium">
                    USDT (TRC20)
                  </Typography>
                  <Box>
                    <Checkbox />
                  </Box>
                </CoinsStyle>
              </Box>
              <Box>
                <Button variant="contained" color="greenBtn">
                  <Typography variant="smallMedium">
                    Save changes
                  </Typography>
                </Button>
              </Box>
            </Box>
          </Modals>
        )
      }
    </ContentPage>
  );
}
