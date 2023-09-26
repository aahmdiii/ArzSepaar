import React, {
  useEffect,
  useState,
} from 'react';
import { Box, Divider, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import ContainerBox from '../../../components/ContainerBox';
import { IMG } from '../../../helpers/images';
import RadioGroupSingleChoice from '../../../components/RadioGroupSingleChoice';
import { AMOUNT_THRESHOLD } from '../../../configs/consts';
import { shopsApi } from '../../../services/_shops';
import CustomSelect from '../../../components/CustomSelect';
import CompletedImg from '../../../media/png/check-mark.png';
import UnCompletedImg from '../../../media/png/uncheck-mark.png';

export default function PaymentsSettings() {
  const { defaultShop } = useSelector((state) => state.app);
  const [currencyComList, setCurrencyComList] = useState(null);
  const [change, setChanger] = useState(null);
  const [op, setOPaid] = useState(defaultShop.overpaid_threshold);
  const [up, setUPaid] = useState(defaultShop.underpaid_threshold);
  const { t } = useTranslation();

  const notify = (title = 'New invoice added', status = true) => {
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

  const tableHeads = [
    { title: `${t('global.currency')}`, key: '86as7dft98a7sd56f98asd76', field: 'currency_name' },
    { title: `${t('setting.serviceCommission')}`, key: '679869fsa95df978a5sd98f', field: 'commission' },
    { title: `${t('setting.networkCommission')}`, key: '980af6sd79f6a98sd6f9asf', field: 'fee' },
  ];

  const { mutate: getCurrencies, data: currencies } = shopsApi.useGetCurrencies();

  function textJustifier(item) {
    if (item === `${t('global.currency')}`) return 'start';
    if (item === `${t('setting.serviceCommission')}`) return 'center';
    return 'end';
  }

  useEffect(() => { getCurrencies(); }, []);

  useEffect(() => {
    setCurrencyComList(currencies?.data);
  }, [defaultShop, change, currencies]);

  const { mutate: updateThreshold } = shopsApi.useUpdateThreshold();
  function setOverPaid(data) {
    setOPaid(data);
    updateThreshold({
      overpaid_threshold: data,
    }, {
      onSuccess: () => {
        notify('Markup has successfully updated', true);
      },
      onError: (error) => {
        if (error.response.data.detail) {
          notify(error.response.data.detail, false);
        } else {
          Object.keys(error.response.data).forEach((key) => {
            notify(`${key}: ${error.response.data[key][0]}`, false);
          });
        }
      },
    });
  }
  function setUnderPaid(data) {
    setUPaid(data);
    updateThreshold({
      underpaid_threshold: data,
    }, {
      onSuccess: () => {
        notify('Covering has successfully updated', true);
      },
      onError: (error) => {
        if (error.response.data.detail) {
          notify(error.response.data.detail, false);
        } else {
          Object.keys(error.response.data).forEach((key) => {
            notify(`${key}: ${error.response.data[key][0]}`, false);
          });
        }
      },
    });
  }

  useEffect(() => {
    if (defaultShop) {
      getCurrencies();
    }
  }, [defaultShop]);

  return (
    <Box fontSize="12px" fontWeight="600">
      <ContainerBox
        title={t('setting.paymentSettings')}
        subTitle={t('setting.chooseTypesOfNotifications')}
        subTitleLink="#"
        subTitleLinkText={t('setting.setUpPaymentSettings')}
        id="paymentsSettings"
      >
        <Divider sx={{ width: 'calc(100% + 40px)', marginLeft: '-20px', marginBottom: '20px' }} />
        <Typography variant="largeBold" color="grayText.primary">
          {t('setting.paymentMarkup')}
        </Typography>
        <Box sx={{ width: { xs: '70%', sm: '30%' }, marginTop: '10px', marginBottom: '10px' }}>
          <CustomSelect
            options={AMOUNT_THRESHOLD}
            value={op}
            onChange={(item) => { setOverPaid(item); }}
          />
        </Box>
        <Typography variant="xxSmallMedium" color="grayText.alpha">
          The amount can be from 0% to 10%. Put in the percentage including up to 2 decimal places.
        </Typography>
        <Box display="flex" flexDirection="column" mt="10px">
          <Typography variant="largeBold" color="grayText.primary">
            {t('setting.paymentCovering')}
          </Typography>
          <Box sx={{ width: { xs: '70%', sm: '30%' }, marginTop: '10px', marginBottom: '10px' }}>
            <CustomSelect
              options={AMOUNT_THRESHOLD}
              value={up}
              onChange={(item) => { setUnderPaid(item); }}
            />
          </Box>
          <Typography variant="xxSmallMedium" color="grayText.alpha">
            The amount can be from 0% to 10%. Put in the percentage
            including up to 2 decimal places.
          </Typography>
        </Box>
      </ContainerBox>

      <ContainerBox
        style={{ padding: '20px 0 0 0', breakAll: 'break-all' }}
        title={<Typography variant="xLarge" color="grayText.primary" sx={{ padding: '20px' }}>{t('global.commission')}</Typography>}
        subTitle={<Typography variant="smallMedium" color="grayText.swcondary" sx={{ padding: '20px 0 20px 20px' }}>{t('setting.payingServiceAndNetworkCommission')}</Typography>}
        subTitleLink="#"
        subTitleLinkText={t('setting.setUpThisFeature')}
        id="commission"
      >
        <Divider sx={{ width: 'calc(100%)' }} />
        <Box width="100%" display="flex" sx={{ flexFlow: 'column nowrap' }}>
          <Box display="flex" sx={{ flexFlow: 'row nowrap' }} padding="1.8rem 1.2rem 1rem 1rem" alignItems="center" color="grayText.alpha">
            {
              tableHeads.map((item) => (
                <Box
                  display="flex"
                  flex="0.7"
                  justifyContent="center"
                  sx={{ ':first-child': { flex: '1' } }}
                  style={{ justifyContent: `${textJustifier(item.title)}` }}
                  key={Math.random()}
                >
                  {item.title}
                </Box>
              ))
            }
          </Box>
          { currencyComList && currencyComList.map((row, index) => (
            <Box width="inherit" display="flex" sx={{ flexFlow: 'column nowrap', backgroundColor: index % 2 === 0 ? 'gray400.main' : 'white' }}>
              <Box
                display="flex"
                sx={{ flexFlow: 'row nowrap' }}
                flex="1"
                justifyContent="center"
                padding="0 10px"
                height="42px"
                key={Math.random()}
              >
                {
                  tableHeads.map((head) => (
                    <Box
                      key={Math.random()}
                      display="flex"
                      flex="0.7"
                      justifyContent="center"
                      sx={{ ':first-child': { flex: '1' } }}
                      padding="10px 5px"
                      maxHeight="42px"
                      style={{ justifyContent: `${textJustifier(head.title)}` }}
                    >
                      {
                        head.field === 'currency_name' && (
                          <>
                            <img
                              src={IMG[row.currency_name]}
                              alt={row.currency_name}
                              style={{ marginRight: '10px' }}
                            />
                            {row[head.field]}
                          </>
                        )
                      }
                      { head.field === 'commission' && (
                      <RadioGroupSingleChoice
                        list={[
                          `${t('setting.shop')}`,
                          `${t('setting.client')}`,
                        ]}
                        currencyName={row.currency_name}
                        defaultChecked={row[`${head.field}_paid_by_user`]}
                        setChanger={setChanger}
                        currencyId={row.id}
                        field={`${head.field}_paid_by_user`}
                        currencies={currencies}
                        setCurrencyComList={setCurrencyComList}
                        statusCurrency="commission_paid_by_user"
                        getCurrencies={getCurrencies}
                      />
                      )}
                      { head.field === 'fee' && (
                      <RadioGroupSingleChoice
                        list={[
                          `${t('setting.shop')}`,
                          `${t('setting.client')}`,
                        ]}
                        currencyName={row.currency_name}
                        defaultChecked={row[`${head.field}_paid_by_user`]}
                        setChanger={setChanger}
                        currencyId={row.id}
                        field={`${head.field}_paid_by_user`}
                        currencies={currencies}
                        setCurrencyComList={setCurrencyComList}
                        statusCurrency="fee_paid_by_user"
                        getCurrencies={getCurrencies}
                      />
                      )}
                    </Box>
                  ))
                }
              </Box>
            </Box>
          ))}
        </Box>
      </ContainerBox>
    </Box>
  );
}
