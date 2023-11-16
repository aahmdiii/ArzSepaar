import {FC, useEffect, useState} from 'react';
import SecurityTopSection from '@merchant/app/modules/account/pages/security/core/components/SecurityTopSection';
import SecurityBottomSection from '@merchant/app/modules/account/pages/security/core/components/SecurityBottomSection';
import {apiSecurity} from 'apps/merchant/src/app/modules/account/pages/security/core/service';
import {useMutation} from '@tanstack/react-query';
import Pagination from '@mui/material/Pagination';
import Box from '@mui/material/Box';
import PayoutWallets from '@merchant/app/modules/account/pages/security/core/components/PayoutWallets';
import ModalNewWallet from '@merchant/app/modules/account/pages/security/core/components/ModalNewWallet';
import TwoFactorAuthentication
  from '@merchant/app/modules/account/pages/security/core/components/TwoFactorAuthentication';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import {OTP} from '@new-zion/theme-ui';
import {toast} from 'react-toastify';
import {IOptionSelect} from '@merchant/app/modules/settings/core/model';
import {ICurrenciesItem} from '@merchant/core/models';

const Security: FC = () => {
  const { currentShop } = useShopContext();
  const {
    mutate: getLatestSessions,
    data: latestInformation = { data: { results: [] } },
  } = useMutation(apiSecurity.useGetLatestSessions);
  const {
    mutate: getPayoutWallets,
    data: payoutWalletsList,
  } = useMutation(apiSecurity.useGetPayoutWallet);
  const {
    mutate: createPayoutWallet
  } = useMutation(apiSecurity.useCreatePayoutWallet);
  const {
    mutate: getCurrencyList
  } = useMutation(apiSecurity.useGetShopCurrency);
  const [ openModalCreateWallet, setOpenModalCreateWallet ] = useState(false);
  const [showTableOptions, setShowTableOptions] = useState({
    limit: 10,
    offset: 0
  });
  const [ page, setPage ] = useState(1);
  const [ countPagination, setCountPagination ] = useState(0);
  const [ currencyList, setCurrencyList ] = useState<IOptionSelect[]>([])
  const [openOtp, setOpenOtp] = useState(false);
  const [ filterPayoutWallet, setFilterPayoutWallet ] = useState({
    limit: 10,
    offset: 0
  })
  const [ fieldCreatePayoutWallet, setFieldCreatePayoutWallet ] = useState({
    address: '',
    currency: 'BNB'
  });
  const getPayoutWallet = () => {
    getPayoutWallets({ id: currentShop?.id, params:{
      limit: filterPayoutWallet.limit,
      offset: filterPayoutWallet.offset,
    }})
  };

  const sendPayoutWallet = (token: string) => {
    createPayoutWallet({
      id: currentShop?.id as string,
      payload: {
        address: fieldCreatePayoutWallet.address,
        currency: fieldCreatePayoutWallet.currency,
        token: token,
      }
    }, {
      onSuccess: ({ data }) => {
        toast.success('Success create new payout wallets');
        setOpenModalCreateWallet(false);
        setOpenOtp(false);
      }
    })
  }
  const getSessions = () => {
    getLatestSessions({
      params: {
        limit: showTableOptions.limit,
        offset: showTableOptions.offset
      }
    }, {
      onSuccess: ({data}) => {
        setCountPagination(data.count)
      }
    });
  }

  useEffect(() => {
    getSessions();
    getPayoutWallet();
    getCurrencyList({id: currentShop?.id}, {
      onSuccess: ({data}) => {
        data.results.map((item:ICurrenciesItem) => {
          setCurrencyList((prevState) => [
            ...prevState,
            {
              label: item.currency_name,
              value: item.currency_name
            }
          ])
        })
      }
    })
  }, [showTableOptions]);

  useEffect(() => {
    getPayoutWallet();
  }, [filterPayoutWallet.limit, filterPayoutWallet.offset]);

  return (
    <>
      <PayoutWallets count={payoutWalletsList?.data.count} payoutWalletsList={payoutWalletsList?.data.results} callBackOpenModalNewWallet={() => setOpenModalCreateWallet(true)} />
      <Box mb={2}>
        <Pagination
          count={Math.ceil(payoutWalletsList?.data.count / 10)}
          onChange={(event, page) => {
            setFilterPayoutWallet((prevState) => ({
              ...prevState,
              offset: (page - 1) * 10,
              limit: 10
            }));

          }}
          shape="rounded"
        />
      </Box>
      <ModalNewWallet
        isOpen={openModalCreateWallet}
        setIsOpen={setOpenModalCreateWallet}
        currencyValue={fieldCreatePayoutWallet.currency}
        selectCallBack={(event) => setFieldCreatePayoutWallet((prevState) => ({
          ...prevState,
          currency: event
        }))}
        submitAction={() => setOpenOtp(true)}
        setAddress={(event) => setFieldCreatePayoutWallet((prevState)=> ({
          ...prevState,
          address: event
        }))}
        currencyList={currencyList}
      />
      <OTP sendOtp={(event) => sendPayoutWallet(event)} isOpenModalOtp={openOtp} setIsOpenModalOtp={setOpenOtp} />
      <TwoFactorAuthentication />
      <SecurityTopSection />
      <SecurityBottomSection latestSessions={latestInformation?.data.results} />
      <Box mt={2}>
        <Pagination
          shape="rounded"
          onChange={(event, page) => {
            setPage(page);
            setShowTableOptions((prevState) => ({
              ...prevState,
              offset: (page - 1) * 10
            }))
          }}
          page={page}
          count={Math.ceil(countPagination / 10)}
        />
      </Box>
    </>
  );
};

export default Security;
