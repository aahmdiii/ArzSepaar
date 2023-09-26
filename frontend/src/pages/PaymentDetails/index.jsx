import React, { useEffect, useState } from 'react';
import {
  Box,
  Divider, InputAdornment, TextField,
  Typography,
} from '@mui/material';
import { toast } from 'react-toastify';
import { useParams, useNavigate } from 'react-router-dom';
import { IoMdSearch } from 'react-icons/io';
import Footer from '../../components/MainFooter';
import PanelContentTableTab
  from '../../components/PanelContentTableTab';
import CompletedImg from '../../media/png/check-mark.png';
import ErrorScreen from '../../components/ErrorScreen';
import ActivityIndicator from '../../components/LoadingPage';
import { IMG } from '../../helpers/images';
import 'react-toastify/dist/ReactToastify.min.css';
import { PROVIDER_PAYMENT_METHODS } from '../../configs/consts';
import styles from './index.module.scss';
import { publicApi } from '../../services/_public';
import UnCompletedImg from '../../media/png/uncheck-mark.png';
import { ContentPage } from '../../components/Content';

export default function PaymentDetails() {
  const { id } = useParams();
  const [type] = useState('Provider');
  const [items] = useState(
    PROVIDER_PAYMENT_METHODS?.filter(
      (
        option,
      ) => option.type === type,
    ).map(
      (option) => option.value,
    ),
  );
  const [selectedTab, setSelectedTab] = useState(
    PROVIDER_PAYMENT_METHODS[0].value,
  );
  const [searchValue] = useState();
  const [data, setData] = useState([]);
  const [locked, setLock] = useState(false);
  const [dataOrigin, setDataOrigin] = useState([]);
  const history = useNavigate();
  const notify = (title, status = true) => {
    if (status) {
      toast.success(title, {
        icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
      });
    } else {
      toast.error(title, {
        icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
      });
    }
  };
  const filterBySearch = (event) => {
    const query = event.target.value;
    let updatedList = [...dataOrigin];
    updatedList = updatedList?.filter(
      (item) => item.name.toLowerCase()
        .indexOf(query.toLowerCase()) !== -1,
    );
    setData(updatedList);
  };

  const { mutate: getCurrencyShops, data: currencyShops } = publicApi.useGetCurrencies();
  const {
    mutate: getInvoicesOrder,
    data: orderInfo,
    isError: statusErr,
  } = publicApi.useGetInvoice(id);
  useEffect(() => {
    getCurrencyShops();
    getInvoicesOrder();
  }, []);
  useEffect(() => {
    setDataOrigin(orderInfo?.data.shop_currencies);
  }, [orderInfo]);
  const { mutate: generateInvoicePayment } = publicApi.useGenerateInvoicePayment(id);
  const sendData = (item) => {
    if (!orderInfo.data?.shop_active) {
      notify('This shop is not active', false);
      return;
    }
    if (locked) return;
    setLock(true);
    const currency = {
      currency: item.currency_id,
    };
    generateInvoicePayment(currency, {
      onSuccess: (response) => {
        history(`/payment/${response.data.id}`);
      },
      onError: (error) => {
        if (error.response.data.detail) {
          notify(error.response.data.detail, false);
        } else {
          notify(Object.values(error.response.data.detail)[0], false);
        }
        setLock(false);
      },
    });
  };

  useEffect(() => {
    if (dataOrigin) {
      if (selectedTab === 'Stable coins') {
        // eslint-disable-next-line array-callback-return,consistent-return
        setData(dataOrigin.filter((item) => {
          if (item.currency_stable.toLowerCase() === 'true') {
            const enabledItem = item;
            enabledItem.enabled = true;
            return enabledItem;
          }
        }));
      }
      if (selectedTab === 'Popular') {
        // eslint-disable-next-line array-callback-return,consistent-return
        setData(dataOrigin.filter((item) => {
          if (item.currency_popular.toLowerCase() === 'true') return item;
        }));
      }
      if (selectedTab === 'All') {
        setData(dataOrigin);
      }
    }
  }, [selectedTab, dataOrigin]);

  if (!currencyShops) return <ActivityIndicator />;
  if (currencyShops) {
    return (
      <Box sx={{ backgroundColor: 'gray600.main' }} display="flex" flexDirection="column" justifyContent="space-between" position="relative">
        <Box textAlign="center" padding="14px 0" sx={{ backgroundColor: 'gray400.main', borderBottom: '1px solid', borderColor: 'gray500.main' }}>
          <Typography variant="xxLargeMedium" height="60px" color="grayText.secondary">DB Zion</Typography>
        </Box>
        <ContentPage sx={{ width: '70%', padding: '20px 20px 0 20px', margin: '30px auto' }}>
          <Typography variant="xLarge" color="grayText.primary">
            Payment Details
          </Typography>
          <Box display="flex" marginTop="10px" className={styles.top}>
            <Typography display="flex" alignItems="center" variant="xxSmallMedium" color="grayText.secondary" sx={{ opacity: '0.7' }}>
              Shop:
              <Typography
                variant="smallMedium"
                sx={{ marginLeft: '2px' }}
              >
                {orderInfo?.data.shop_name}
              </Typography>
            </Typography>
          </Box>
          <Box display="flex" justifyContent="space-between" padding="16px" margin="16px 0" width="fit-content" alignItems="center" sx={{ backgroundColor: 'grayText.secondary' }} borderRadius="8px">
            <Typography variant="xxSmallMedium" color="gray400.main" sx={{ opacity: '0.7', marginRight: '40px' }}>Order amount</Typography>
            <Typography variant="xLarge" id="amountOfPayment" color="gray500.main" sx={{ margin: '0' }}>
              {Number(orderInfo?.data.amount).toLocaleString(
                'US-en',
                { maximumFractionDigits: 7, minimumFractionDigits: 2 },
              )}
              <Typography variant="xLargeMedium" color="gray500.main" sx={{ marginLeft: '6px' }}>$</Typography>
            </Typography>
          </Box>
          <Divider sx={{ width: 'calc(100% + 40px)', marginLeft: '-20px', marginBottom: '16px' }} />
          <Typography variant="largeBold" color="grayText.primary">
            Please select one of these payment methods
          </Typography>
          <Box marginTop="16px" display="flex" width="calc(100% - 3rem)">
            <PanelContentTableTab
              items={items || []}
              selectedTab={selectedTab}
              setSelectedTab={setSelectedTab}
            />
          </Box>
          <Divider sx={{ width: 'calc(100% + 40px)', marginLeft: '-20px' }} />
          <Box
            marginTop="10px"
            borderRadius="8px"
            sx={{
              backgroundColor: 'baGray.main',
              width: { xs: '100%', sm: '48%' },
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
                        color: 'grayText.alpha',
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
          <Box display="flex" justifyContent="space-between" flexWrap="wrap" padding="10px 0" sx={{ flexDirection: { xs: 'column', sm: 'row' } }} id="coins">
            {data.map((i) => (
              <button
                key={i.id}
                id={i.currency_name}
                name={`coin ${i.coin_name} ${i.name}`}
                className={styles.coinsWrapper}
                onClick={() => sendData(i)}
                type="button"
              >
                <img
                  src={IMG[i.coin_name]}
                  alt="coin"
                  style={{ width: '56px', height: '56px', margin: '14px' }}
                />
                <Box textAlign="left">
                  <Typography variant="largeBold" color="grayText.primary">{i.coin_name}</Typography>
                  <Typography variant="smallSemiBold" className={styles.search} sx={{ marginTop: '3px' }}>{i.name}</Typography>
                </Box>
              </button>
            ))}
          </Box>
        </ContentPage>
        <Footer />
      </Box>
    );
  }
  return <ErrorScreen status={statusErr?.msg.status} />;
}
