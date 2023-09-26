import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  CircularProgress,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { setDefault } from '../../../redux/app.slice';
import { ReactComponent as CheckCircle } from '../../../media/svg/circle-check-solid.svg';
import ToggleSwitch from '../../../components/ToggleSwitch';
import NewShop from './NewShop';
import ChangePassword from '../../Settings/General/ChangePassword';
import { shopsApi } from '../../../services/_shops';

const StyledForContainer = styled('div')({
  backgroundColor: 'white',
  overflow: 'hidden',
  border: '1px solid #E7E5E4',
  borderRadius: '8px',
  padding: '20px',
  margin: '20px 0',
  display: 'flex',
  justifyContent: 'space-between',
});

const StyledForInput = {
  backgroundColor: '#e5e7eb',
  border: '1px solid #e5e7eb',
  borderRadius: '12px',
  cursor: 'pointer',
  marginLeft: '5px',
  width: '24px',
  height: '24px',
};

export default function AccountShop() {
  const dispatch = useDispatch();
  const data = useSelector((state) => state.app.allShops);
  const [newShopModalIsOpen, setNewShopModalIsOpen] = useState(false);
  const [statusModalIsOpen, setStatusModalIsOpen] = useState(false);
  const [selectedShop, setSelectedShop] = useState(-1);
  const [changeName, setChangeName] = useState(false);
  const { defaultShop } = useSelector((state) => state.app);
  const { t } = useTranslation();
  const addNewShop = () => {
    setNewShopModalIsOpen(true);
  };

  const {
    mutate: defaultShopUpdate,
    isLoading: defaultLoading,
  } = shopsApi.useDefaultShop();
  const [targetShopId, setTargetShopId] = useState();
  const changeStatus = (i, editName = false) => {
    if (editName) setChangeName(true);
    setSelectedShop(i);
    setStatusModalIsOpen(true);
  };

  const setDefaultShop = (shop) => {
    setTargetShopId(shop.id);
    console.log(shop.id);
    defaultShopUpdate({}, {
      onSuccess: () => {
        toast.success(`${t('message.Default shop is changed')}`);
        dispatch(setDefault(shop));
      },
      onError: () => {
        toast.error(`${t('message.Default shop isn\'t changed, please try again!')}`);
      },
    });
  };

  useEffect(() => {
    if (!statusModalIsOpen) setChangeName(false);
  }, [statusModalIsOpen]);

  function compare(a, b) {
    if (a.name < b.name) {
      return -1;
    }
    if (a.name > b.name) {
      return 1;
    }
    return 0;
  }

  const CardRenderer = () => [...data]?.sort(compare).map((i) => (
    <StyledForContainer
      sx={{
        justifyContent: { xs: 'space-between' },
        flexDirection: { xs: 'column', sm: 'row' },
        flexWrap: { xs: 'wrap', md: 'nowrap' },
      }}
      key={i.id}
    >
      <Box display="flex" flexDirection="column">
        <Typography variant="xLarge" sx={{ marginBottom: '11px', textAlign: 'left', color: !i.active ? 'grayText.alpha' : 'primary.main' }}>{i.name}</Typography>
        <Button variant="text" size="small" sx={{ cursor: 'pointer' }} id={i.name} onClick={() => changeStatus(i, true)}>
          <Typography variant="smallMedium" color="primary.main">{t('global.edit')}</Typography>
        </Button>
      </Box>
      <Box display="flex" alignItems="center" flexWrap="wrap">
        <Box display="inline-flex" alignItems="center" sx={{ margin: { xs: '0', sm: '5px 0 0 0', md: '0 0 0 30px' } }}>
          <Typography display="flex" alignItems="center" sx={{ marginRight: '16px' }} variant="xxSmallSemiBold" color="grayText.alpha">
            {t('account.default')}
            {i?.id === defaultShop.id && <CheckCircle />}
            {
              (i?.id !== defaultShop.id)
              && (
                defaultLoading && i?.id === targetShopId
                  ? <CircularProgress color="success" size={20} sx={{ marginLeft: '5px' }} />
                  : (
                    <input
                      id={i.id}
                      style={StyledForInput}
                      onClick={() => setDefaultShop(i)}
                      type="button"
                    />
                  )
              )
            }
          </Typography>
        </Box>
        <Box display="inline-flex" alignItems="center" sx={{ margin: { xs: '0', sm: '5px 0 0 0', md: '0 0 0 30px' } }}>
          <Typography display="flex" alignItems="center" variant="xxSmallSemiBold" color="grayText.alpha">{t('account.active')}</Typography>
          <ToggleSwitch
            id={Math.random()}
            item={i}
            checked={i.active}
            onClick={() => changeStatus(i)}
          />
        </Box>
      </Box>
    </StyledForContainer>
  ));

  return (
    <>
      <StyledForContainer
        sx={{
          justifyContent: { xs: 'space-between' },
          flexDirection: { xs: 'column', sm: 'row' },
          flexWrap: { xs: 'wrap', md: 'nowrap' },
        }}
      >
        <Typography color="grayText.secondary" variant="smallMedium" display="flex" flexWrap="wrap" sx={{ opacity: '0.6', marginBottom: '20px', width: { xs: '100%', md: '77%' } }}>
          {t('account.controlYourExistingShops')}
        </Typography>
        <Box sx={{ textAlign: { xs: 'left', md: 'right' }, width: { xs: '100%', md: '25%' } }}>
          <Button variant="contained" color="greenBtn" onClick={addNewShop} sx={{ whiteSpace: 'nowrap', padding: '7px 15px', marginTop: '0' }}>
            <Typography variant="smallMedium" color="#F1F5F9">
              {t('global.addNewShop')}
            </Typography>
          </Button>
        </Box>
      </StyledForContainer>
      <CardRenderer />
      {newShopModalIsOpen
        && (
        <NewShop setIsOpen={setNewShopModalIsOpen} open={newShopModalIsOpen} />
        )}
      {statusModalIsOpen
        && (
          <ChangePassword
            setIsOpen={setStatusModalIsOpen}
            open={statusModalIsOpen}
            shop={selectedShop}
            changeName={changeName}
            defaultShop={defaultShop}
          />
        )}
    </>
  );
}
