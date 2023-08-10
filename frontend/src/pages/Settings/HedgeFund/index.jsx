import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box, Button, Checkbox, Divider, InputAdornment, TextField, Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { useSelector } from 'react-redux';
import { IoMdSearch } from 'react-icons/io';
import { ContentPage } from '../../../components/Content';
import ToggleSwitch from '../../Panel/PanelContent/ToggleSwitch';
import Modals from '../../Panel/Modal';
import CustomSelect from '../../../components/CustomSelect';
import { setCommission, setThreshold } from '../../../apis';
import { IMG } from '../../../helpers/images';
import { ReactComponent as CheckIcon } from '../../../media/svg/check-icon.svg';
import { ReactComponent as SquareIcon } from '../../../media/svg/square-icon.svg';
import { ReactComponent as ArrowLeft } from '../../../media/svg/arrow-left.svg';
import { shopsApi } from '../../../services/_shops';

const CoinsStyle = styled('div')(() => ({
  width: '95%',
  padding: '3px 13px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
}));

const CoinsContainerStyle = styled('div')(() => ({
  marginTop: '20px',
  height: '300px',
  overflowY: 'auto',
}));

export default function HedgeFund({ setOpenHedgeFund }) {
  const [status, setStatus] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [data, setData] = useState([]);
  const [list, setList] = useState([]);
  const [coinList, setCoinList] = useState();
  const [currencyName, setCurrencyName] = useState();
  const [searchValue] = useState();
  const { defaultShop } = useSelector((state) => state.app);
  const { t } = useTranslation();

  const { mutate: getCurrencies, data: currencies } = shopsApi.useGetCurrencies();

  useEffect(() => {
    getCurrencies();
  }, []);

  useEffect(() => {
    setData(currencies?.data);
    setList(currencies?.data);
    const coins = [];
    setCurrencyName(currencies?.data[0].currency_name);
    currencies?.data.map((item) => (
      coins.push({
        id: item.currency_id,
        label: item.currency_name,
        value: item.currency_name,
      })
    ));
    setCoinList(coins);
  }, [currencies]);

  const updateHedgeFund = (currencyId, auto, statusField) => {
    setCommission(defaultShop.id, {
      id: currencyId,
      [statusField]: !auto,
    }).then((res) => {
      /* eslint no-param-reassign: "error" */
      const newList = list.filter((item) => {
        if (item.id === res.data.id) {
          item.auto_exchange = !item.auto_exchange;
        }
        return list;
      });
      setList(newList);
    });
  };
  const onChangeAutoConvertCurrency = (name) => {
    const selectedCoin = coinList.filter((item) => item.label === name && item.id);
    setThreshold(defaultShop.id, {
      auto_convert_destination_currency: selectedCoin[0].id,
    }).then((res) => {
      if (res.status === 200) {
        setCurrencyName(name);
        // TODO: add toast to show success
      }
    }).catch((err) => {
      // TODO: add toast to show err
      console.log(err);
    });
  };
  const Counter = { item: 1 };

  const filterBySearch = (event) => {
    const query = event.target.value;
    let updatedList = [...data];
    updatedList = updatedList?.filter(
      (item) => item.currency_name.toLowerCase()
        .indexOf(query.toLowerCase()) !== -1,
    );
    setList(updatedList);
  };
  function coinsExchange() {
    if (!status) {
      return (
        <Box
          style={{
            width: '50px',
            height: '10px',
            backgroundColor: '#D2D3D7',
            borderRadius: '8px',
            marginTop: '5px',
          }}
        />
      );
    }
    return (
      list.map((item) => {
        if (item.auto_exchange === true) {
          return (
            <Box
              display="flex"
              alignItems="center"
              gap={1}
              p={1}
              borderRadius={2}
              border={1}
              borderColor="success.main"
            >
              <img
                src={IMG[item.currency_name]}
                alt={IMG[item.currency_name]}
                width={24}
              />
              <Typography variant="smallMedium">{item.currency_name}</Typography>
            </Box>
          );
        } return null;
      })
    );
  }
  return (
    <Box>
      <Box display="flex" alignItems="center" marginBottom="15px">
        <Button variant="text" colorText="black" onClick={() => setOpenHedgeFund(false)}>
          <ArrowLeft />
          <Typography
            variant="mediumSemiBold"
          >
            {t('setting.hedgeFundBack')}
          </Typography>
        </Button>
      </Box>
      <Divider />
      <ContentPage sx={{ mt: 3, paddingBottom: '15px' }}>
        <Box padding="15px 15px 0 15px">
          <Box display="flex" flexDirection="column">
            <Typography variant="xLarge" color="grayText.primary">
              {t('setting.hedgeFund')}
            </Typography>
            <Typography
              variant="smallMedium"
              color="grayText.secondary"
              marginTop="10px"
              lineHeight="25px"
            >
              {t('setting.hedgingAutomaticallyConverted')}
              <Typography variant="smallSemiBold" color="greenBtn.main">
                  &nbsp;
                {t('setting.LearnMoreAboutHedgeFund')}
              </Typography>
            </Typography>
            <Box display="flex" alignItems="center" marginTop="10px">
              {status === true
                ? (
                  <Typography
                    color="grayText.alpha"
                    variant="smallSemiBold"
                    marginRight="10px"
                  >
                    {t('setting.on')}
                  </Typography>
                )
                : (
                  <Typography
                    color="grayText.alpha"
                    variant="smallSemiBold"
                    marginRight="10px"
                  >
                    {t('setting.off')}
                  </Typography>
                )}
              <ToggleSwitch
                onClick={() => setStatus(!status)}
                checked={status}
                item={status}
                id={Math.random()}
              />
            </Box>
          </Box>
          <Box marginTop="20px" display="flex" flexDirection="column">
            <Typography variant="largeBold" color="grayText.primary">
              {t('setting.HedgeFundCurrency')}
            </Typography>
            <Typography
              variant="smallMedium"
              color="grayText.secondary"
              marginTop="5px"
            >
              {t('setting.ChooseWhatCurrency')}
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
              {t('setting.yourCoinsToExchange')}
            </Typography>
            <Typography variant="smallMedium" color="grayText.secondary" marginTop="5px">
              {t('setting.chooseCoins')}
            </Typography>
            <Box display="flex" gap={2} mt={2} id="coinsToExchange">
              {coinsExchange()}
            </Box>
          </Box>
        </Box>
        <Button
          variant="text"
          colorText="green"
          onClick={() => setOpenModal(true)}
          sx={!status ? { display: 'none' } : { display: 'flex' }}
        >
          <Typography variant="smallMedium">
            {t('global.edit')}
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
            id="modal"
          >
            <Box>
              <Box display="flex" flexDirection="column">
                <Typography variant="xLarge" color="grayText.primary">
                  {t('setting.hedgeFundSettings')}
                </Typography>
                <Typography variant="smallMedium" color="grayText.secondary">
                  {t('setting.usedForHedgeFund')}
                </Typography>
              </Box>
              <Box marginTop="20px">
                <Typography variant="largeBold" color="grayText.primary">
                  {t('setting.hedgeFundCryptocurrency')}
                </Typography>
                <Box width="30%" marginTop="10px">
                  <CustomSelect
                    value={currencyName}
                    options={coinList}
                    onChange={onChangeAutoConvertCurrency}
                  />
                </Box>
              </Box>
              <Box marginTop="20px">
                <Typography variant="largeBold" color="grayText.primary">
                  {t('setting.chooseCoinsToExchange')}
                </Typography>
                <Box
                  width="50%"
                  marginTop="10px"
                  sx={{
                    backgroundColor: '#F3F4F6',
                    borderRadius: '8px',
                  }}
                >
                  <TextField
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <IoMdSearch
                            style={{
                              fontSize: '22px',
                              fontWeight: '600',
                              color: '#94A3B8',
                            }}
                          />
                        </InputAdornment>
                      ),
                    }}
                    placeholder="BTC, ETC, USDT..."
                    onChange={filterBySearch}
                    value={searchValue}
                  />
                </Box>
              </Box>
              <CoinsContainerStyle id="coins">
                {
                  list.map((item) => {
                    Counter.item += 1;
                    let background = '';
                    if (Counter.item % 2 === 0) {
                      background = '#F8FAFC';
                    }
                    return (
                      <CoinsStyle sx={{ backgroundColor: background }}>
                        <Box display="flex" alignItems="center">
                          <img
                            alt={item.currency_name}
                            src={IMG[item.currency_name]}
                            style={{ marginRight: '10px' }}
                          />
                          <Typography
                            color="grayText.secondary"
                            variant="xxSmallMedium"
                          >
                            {item.currency_name}
                          </Typography>
                        </Box>
                        <Box>
                          <Checkbox
                            variant="transparent"
                            disableRipple
                            icon={<SquareIcon />}
                            checkedIcon={<CheckIcon />}
                            id={item.currency_name}
                            checked={item.auto_exchange}
                            onChange={() => updateHedgeFund(item.id, item.auto_exchange, 'auto_exchange')}
                          />
                        </Box>
                      </CoinsStyle>
                    );
                  })
                }
              </CoinsContainerStyle>
            </Box>
          </Modals>
          )
        }
      </ContentPage>
    </Box>
  );
}
