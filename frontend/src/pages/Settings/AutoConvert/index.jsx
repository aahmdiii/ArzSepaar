import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  InputAdornment,
  Skeleton,
  TextField,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { IoMdSearch } from 'react-icons/io';
import { toast } from 'react-toastify';
import { ContentPage } from '../../../components/Content';
import ToggleSwitch from '../../Panel/PanelContent/ToggleSwitch';
import Modals from '../../Panel/Modal';
import CustomSelect from '../../../components/CustomSelect';
import { IMG } from '../../../helpers/images';
import { ReactComponent as CheckIcon } from '../../../media/svg/check-icon.svg';
import { ReactComponent as SquareIcon } from '../../../media/svg/square-icon.svg';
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
  '&::-webkit-scrollbar': {
    display: 'none',
  },
  overflowX: 'hidden',
}));

export default function AutoConvert() {
  const [status, setStatus] = useState(false);
  const { defaultShop } = useSelector((state) => state.app);
  const [openModal, setOpenModal] = useState(false);
  const [data, setData] = useState([]);
  const [list, setList] = useState([]);
  const [coinList, setCoinList] = useState();
  const [currencyName, setCurrencyName] = useState();
  const [searchValue] = useState();
  const { t } = useTranslation();
  const { mutate: getCurrencies, data: currencies } = shopsApi.useGetCurrencies();
  const {
    mutate: updateCurrencies,
    isLoading: updateCurrenciesLoading,
  } = shopsApi.useUpdateCurrencies();
  const { mutate: updateAutoConvertCurrency } = shopsApi.useUpdateAutoConvertCurrency();
  const { mutate: updateAutoConvert } = shopsApi.useUpdateAutoConvert();
  const {
    mutate: getShopDefault,
    data: getShop,
    isLoading: getShopLoading,
  } = shopsApi.useGetShopsDefault();
  useEffect(() => {
    getCurrencies();
    getShopDefault({}, {
      onSuccess: (item) => {
        setStatus(item.data.auto_convert);
      },
    });
  }, []);
  useEffect(() => {
    if (defaultShop) {
      getShopDefault({}, {
        onSuccess: (item) => {
          setCurrencyName(item.data.auto_convert_currency);
          setStatus(item.data.auto_convert);
        },
      });
    }
  }, [defaultShop]);

  useEffect(() => {
    setData(currencies?.data);
    setList(currencies?.data);
    const coins = [];
    // setCurrencyName(currencies?.data[0].currency_name);
    currencies?.data.map((item) => (
      coins.push({
        id: item.currency_id,
        label: item.currency_name,
        value: item.currency_name,
      })
    ));
    setCoinList(coins);
  }, [currencies]);
  const [targetItem, setTargetItem] = useState();
  const updateHedgeFund = (currencyId, auto, statusField) => {
    setTargetItem(currencyId);
    updateCurrencies({
      id: currencyId,
      [statusField]: !auto,
    }, {
      onSuccess: () => {
        const newList = list.map((item) => {
          if (item.id === currencyId) {
            return {
              ...item,
              auto_convert: !item.auto_convert,
            };
          }
          return item;
        });
        setList(newList);
      },
    });
  };

  const autoConvert = () => {
    updateAutoConvert({
      auto_convert: !getShop?.data.auto_convert,
    }, {
      onSuccess: () => {
        setStatus(!status);
        getShopDefault();
        if (!status) {
          toast.success('Auto convert is enabled');
        } else {
          toast.success('Auto convert is disabled');
        }
      },
      onError: (error) => {
        if (error.response.data.detail) {
          toast.error(error.response.data.detail);
        } else {
          Object.keys(error.response.data).forEach((key) => {
            const errors = `${key.charAt(0).toUpperCase() + key.slice(1)}: ${error.response.data[key][0]}`;
            toast.error(errors);
          });
        }
      },
    });
  };
  const onChangeAutoConvertCurrency = (name) => {
    const selectedCoin = coinList.filter((item) => item.label === name && item.id);
    updateAutoConvertCurrency({
      currency_name: selectedCoin[0].value,
    }, {
      onSuccess: () => {
        toast.success('Update Success');
        setCurrencyName(name);
      },
      onError: (error) => {
        toast.error(error.response.data.detail);
      },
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
    if (list && status) {
      return (
        list.map((item) => {
          if (item.auto_convert === true) {
            return (
              <Box
                display="flex"
                alignItems="center"
                gap={1}
                p={1}
                borderRadius={2}
                border={1}
                borderColor="gray100.main"
              >
                <img
                  src={IMG[item.currency_name]}
                  alt={IMG[item.currency_name]}
                  width={24}
                />
                <Typography variant="smallMedium">{item.currency_name}</Typography>
              </Box>
            );
          }
          return null;
        })
      );
    }
    return null;
  }
  function coinsCurrency() {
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
    if (status && !getShopLoading) {
      return (
        <Box>
          <Typography variant="xxxLarge" color="primary">{currencyName}</Typography>
        </Box>
      );
    }
    return null;
  }
  return (
    <Box>
      <ContentPage sx={{ mt: 3, paddingBottom: '15px' }}>
        <Box padding="15px 15px 0 15px">
          <Box display="flex" flexDirection="column">
            <Typography variant="xLarge" color="grayText.primary">
              {t('global.autoConvert')}
            </Typography>
            <Typography
              variant="smallMedium"
              color="grayText.secondary"
              marginTop="10px"
              lineHeight="25px"
            >
              {t('setting.autoConvertAutomaticallyConverted')}
              <Typography variant="smallSemiBold" color="greenBtn.main">
                  &nbsp;
                {t('setting.LearnMoreAboutHedgeFund')}
              </Typography>
            </Typography>
            {
              getShopLoading
                ? (
                  <Skeleton variant="text" animation="wave" />
                ) : (
                  <Box display="flex" alignItems="center" marginTop="10px">
                    <Typography
                      color="grayText.alpha"
                      variant="smallSemiBold"
                      marginRight="10px"
                    >
                      {getShop?.data.auto_convert ? t('setting.on') : t('setting.off')}
                    </Typography>
                    <ToggleSwitch
                      onClick={() => { autoConvert(); }}
                      checked={status}
                      item={status}
                      id={Math.random()}
                    />
                  </Box>
                )
            }
          </Box>
          <Box marginTop="20px" display="flex" flexDirection="column">
            <Typography variant="largeBold" color="grayText.primary">
              {t('setting.HedgeFundCurrency')}
            </Typography>
            <Typography
              variant="smallMedium"
              color="grey.secondary"
              marginTop="5px"
            >
              {t('setting.ChooseWhatCurrency')}
            </Typography>
            {
              getShopLoading
                ? (
                  <Skeleton variant="text" animation="wave" width="large" />
                ) : (
                  <Box display="flex" gap={2} mt={2}>
                    {coinsCurrency()}
                  </Box>
                )
            }
          </Box>
          <Box marginTop="20px" display="flex" flexDirection="column">
            <Typography variant="largeBold" color="grayText.primary">
              {t('setting.yourCoinsToExchange')}
            </Typography>
            <Typography variant="smallMedium" color="grey.secondary" marginTop="5px">
              {t('setting.chooseCoins')}
            </Typography>
            {
              getShopLoading
                ? (
                  <Skeleton variant="text" animation="wave" width="large" />
                ) : (
                  <Box display="flex" flexWrap="wrap" gap={2} mt={2} id="coinsToExchange">
                    {coinsExchange()}
                  </Box>
                )
            }
          </Box>
        </Box>
        {
          getShopLoading
            ? (
              <Skeleton variant="text" animation="wave" sx={{ marginLeft: '15px' }} />
            ) : (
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
            )
        }
        {
          openModal && (
          <Modals
            setModalOpen={setOpenModal}
            open={openModal}
            handleClose={() => setOpenModal(false)}
            type="hedgeFund"
            id="modal"
          >
            <Box>
              <Box display="flex" flexDirection="column">
                <Typography variant="xLarge" color="grayText.primary">
                  {t('setting.autoConvertSettings')}
                </Typography>
                <Typography variant="smallMedium" color="grey.secondary" marginTop="10px">
                  {t('setting.usedForAutoConvert')}
                </Typography>
              </Box>
              <Box marginTop="20px">
                <Typography variant="largeBold" color="grayText.primary">
                  {t('setting.autoConvertCryptocurrency')}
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
                  {t('setting.chooseCoinsToConvert')}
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
                      <CoinsStyle
                        sx={{ backgroundColor: background }}
                      >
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
                        <Box key={item.currency_name}>
                          {updateCurrenciesLoading && targetItem === item.id ? (
                            <CircularProgress size={25} />
                          ) : (
                            <Checkbox
                              variant="transparent"
                              disableRipple
                              icon={<SquareIcon />}
                              checkedIcon={<CheckIcon />}
                              id={item.currency_name}
                              checked={item.auto_convert}
                              onChange={() => updateHedgeFund(item.id, item.auto_convert, 'auto_convert')}
                              disabled={updateCurrenciesLoading}
                            />
                          )}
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
