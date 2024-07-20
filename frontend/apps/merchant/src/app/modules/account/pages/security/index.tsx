import { FC, useEffect, useState } from 'react';
import SecurityTopSection from '@merchant/app/modules/account/pages/security/core/components/SecurityTopSection';
import SecurityBottomSection from '@merchant/app/modules/account/pages/security/core/components/SecurityBottomSection';
import { apiSecurity } from 'apps/merchant/src/app/modules/account/pages/security/core/service';
import { useMutation } from '@tanstack/react-query';
import Pagination from '@mui/material/Pagination';
import Box from '@mui/material/Box';
import PayoutWallets from '@merchant/app/modules/account/pages/security/core/components/PayoutWallets';
import ModalNewWallet from '@merchant/app/modules/account/pages/security/core/components/ModalNewWallet';
import TwoFactorAuthentication from '@merchant/app/modules/account/pages/security/core/components/TwoFactorAuthentication';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { OTP } from '@new-zion/theme-ui';
import { toast } from 'react-toastify';
import { IOptionSelect } from '@merchant/app/modules/settings/core/model';
import { ICurrenciesItem } from '@merchant/core/models';
import IpsSection from '@merchant/app/modules/account/pages/security/core/components/IpsSection';
import CreateModalOfIp from '@merchant/app/modules/account/pages/security/core/components/CreateModalOfIp';

const Security: FC = () => {
  const { currentShop } = useShopContext();
  const {
    mutate: getLatestSessions,
    data: latestInformation = { data: { results: [] } },
  } = useMutation(apiSecurity.useGetLatestSessions);
  const {
    mutate: getPayoutWallets,
    data: payoutWalletsList,
    isLoading: isLoadingGEtPayoutWallet,
  } = useMutation(apiSecurity.useGetPayoutWallet);
  const { mutate: createPayoutWallet, isLoading: createWalletLoading } = useMutation(
    apiSecurity.useCreatePayoutWallet
  );
  const { mutate: getCurrencyList } = useMutation(
    apiSecurity.useGetShopCurrency
  );
  const {
    mutate: getIpsList,
    data: ipShopList,
    isLoading: isLoadingGetIP,
  } = useMutation(apiSecurity.useGetIpsShop);
  const { mutate: deleteShopApi } = useMutation(apiSecurity.useDeleteIps);

  const [openModalCreateWallet, setOpenModalCreateWallet] = useState(false);
  const [showTableOptions, setShowTableOptions] = useState({
    limit: 10,
    offset: 0,
  });
  const [page, setPage] = useState(1);
  const [countPagination, setCountPagination] = useState(0);
  const [currencyList, setCurrencyList] = useState<IOptionSelect[]>([]);
  const [openOtp, setOpenOtp] = useState(false);
  const [filterPayoutWallet, setFilterPayoutWallet] = useState({
    limit: 10,
    offset: 0,
  });
  const [fieldCreatePayoutWallet, setFieldCreatePayoutWallet] = useState({
    address: '',
    currency: 'BNB',
  });
  const [openModalIp, setOpenModalIp] = useState(false);
  const [addressShop, setAddressShop] = useState('');
  const [otpIp, setOtpIp] = useState(false);
  const { mutate: createIp , isLoading: createIpLoading} = useMutation(apiSecurity.useCreateIps);
  const { mutate: deleteWithdrawalsWallets } = useMutation(
    apiSecurity.useDeleteWithdrawalWallet
  );
  const [filterIps, setFilterIps] = useState({
    limit: 10,
    offset: 0,
  });
  const getPayoutWallet = () => {
    getPayoutWallets({
      id: currentShop?.id,
      params: {
        limit: filterPayoutWallet.limit,
        offset: filterPayoutWallet.offset,
      },
    });
  };

  const sendPayoutWallet = (token: string) => {
    createPayoutWallet(
      {
        id: currentShop?.id as string,
        payload: {
          address: fieldCreatePayoutWallet.address,
          currency: fieldCreatePayoutWallet.currency,
          token: token,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('New withdraw wallet has created successfully');
          setOpenModalCreateWallet(false);
          setOpenOtp(false);
          getPayoutWallet();
        },
      }
    );
  };
  const getSessions = () => {
    getLatestSessions(
      {
        params: {
          limit: showTableOptions.limit,
          offset: showTableOptions.offset,
        },
      },
      {
        onSuccess: ({ data }) => {
          setCountPagination(data.count);
        },
      }
    );
  };
  const getIpList = () => {
    getIpsList({
      id: currentShop?.id,
      params: {
        limit: filterIps.limit,
        offset: filterIps.offset,
      },
    });
  };
  const createIpShop = (token: string) => {
    createIp(
      {
        id: currentShop?.id,
        payload: {
          token: token,
          address: addressShop,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Create New IPs');
          getIpList();
          setOtpIp(false);
          setOpenModalIp(false);
        },
      }
    );
  };
  const deleteIps = (ipsId: string) => {
    deleteShopApi(
      {
        shopId: currentShop?.id as string,
        id: ipsId,
      },
      {
        onSuccess: ({ data }) => {
          getIpList();
          toast.success('Deleted IP');
        },
      }
    );
  };

  const deletedWallet = (id: string) => {
    deleteWithdrawalsWallets(
      {
        shopId: currentShop?.id,
        id: id,
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Deleted');
          getPayoutWallet();
        },
      }
    );
  };

  useEffect(() => {
    getSessions();
    getPayoutWallet();
    getIpList();
    getCurrencyList(
      { id: currentShop?.id },
      {
        onSuccess: ({ data }) => {
          data.results.map((item: ICurrenciesItem) => {
            setCurrencyList((prevState) => [
              ...prevState,
              {
                label: item.coin_code + `${item.network_token_standard ? ` (${item.network_token_standard})` : ''}`,
                value: item.name,
              },
            ]);
          });
        },
      }
    );
  }, [showTableOptions]);

  useEffect(() => {
    getPayoutWallet();
  }, [filterPayoutWallet.limit, filterPayoutWallet.offset]);

  useEffect(() => {
    getIpList();
  }, [filterIps.offset]);

  return (
    <>
      <PayoutWallets
        isLoading={isLoadingGEtPayoutWallet}
        count={payoutWalletsList?.data.count}
        payoutWalletsList={payoutWalletsList?.data.results}
        callBackOpenModalNewWallet={() => setOpenModalCreateWallet(true)}
        deleteAction={(id) => deletedWallet(id)}
      />
      {payoutWalletsList?.data.count > 10 && (
        <Box mb={2}>
          <Pagination
            count={Math.ceil(payoutWalletsList?.data.count / 10)}
            onChange={(event, page) => {
              setFilterPayoutWallet((prevState) => ({
                ...prevState,
                offset: (page - 1) * 10,
                limit: 10,
              }));
            }}
            shape="rounded"
          />
        </Box>
      )}
      <ModalNewWallet
        isOpen={openModalCreateWallet}
        setIsOpen={setOpenModalCreateWallet}
        currencyValue={fieldCreatePayoutWallet.currency}
        selectCallBack={(event) =>
          setFieldCreatePayoutWallet((prevState) => ({
            ...prevState,
            currency: event,
          }))
        }
        submitAction={() => setOpenOtp(true)}
        setAddress={(event) =>
          setFieldCreatePayoutWallet((prevState) => ({
            ...prevState,
            address: event,
          }))
        }
        currencyList={currencyList}
        createWalletLoading={createWalletLoading}
      />
      <OTP
        sendOtp={(event) => sendPayoutWallet(event)}
        isOpenModalOtp={openOtp}
        setIsOpenModalOtp={setOpenOtp}
      />

      <IpsSection
        isLoading={isLoadingGetIP}
        count={ipShopList?.data.count}
        callbackCreateIp={() => setOpenModalIp(true)}
        ipsList={ipShopList?.data.results}
        deleteIps={(ipsShopId) => deleteIps(ipsShopId)}
      />
      <Box mb={2}>
        {ipShopList?.data.count !== 0 && !isLoadingGetIP && (
          <Pagination
            count={Math.ceil(ipShopList?.data.count / 10)}
            onChange={(event, page) => {
              setFilterIps((prevState) => ({
                ...prevState,
                offset: (page - 1) * 10,
                limit: 10,
              }));
            }}
            shape="rounded"
          />
        )}
      </Box>
      <CreateModalOfIp
        isOpen={openModalIp}
        setIsOpen={setOpenModalIp}
        submitAction={() => setOtpIp(true)}
        setAddress={(event) => setAddressShop(event)}
        createIpLoading={createIpLoading}
      />
      <OTP
        sendOtp={(event) => createIpShop(event)}
        isOpenModalOtp={otpIp}
        setIsOpenModalOtp={setOtpIp}
      />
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
              offset: (page - 1) * 10,
            }));
          }}
          page={page}
          count={Math.ceil(countPagination / 10)}
        />
      </Box>
    </>
  );
};

export default Security;
