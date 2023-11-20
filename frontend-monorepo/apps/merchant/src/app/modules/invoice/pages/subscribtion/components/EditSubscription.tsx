import Box from '@mui/material/Box';
import SvgIcon from '@mui/material/SvgIcon';
import ArrowLeft from '@new-zion/assets/svg/arrow-left.svg';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { ZionBaseCard, ZionSelect } from '@new-zion/theme-ui';
import SubscriptionTitle from '@merchant/app/modules/invoice/pages/subscribtion/components/SubscriptionTitle';
import { PeriodMonth } from '@merchant/app/modules/invoice/pages/subscribtion/core/constant';
import Button from '@mui/material/Button';
import React, { FC, useEffect, useState } from 'react';
import TextField from '@mui/material/TextField';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import { subscriptionService } from '@merchant/app/modules/invoice/core/service';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import {
  ICustomer,
  IEditSubscription,
  IOptionSelect,
} from '@merchant/app/modules/invoice/core/model';
import TableCreateSubscription from '@merchant/app/modules/invoice/pages/subscribtion/components/TableCreateSubscription';
import * as XLSX from 'xlsx';
import { toast } from 'react-toastify';

export interface IFieldSubscription {
  title: string;
  placeholder: string;
  setValue: (event: string) => void;
  value?: string | number;
}

export const FieldSubscription: FC<IFieldSubscription> = ({
  title,
  placeholder,
  setValue,
  value,
}) => {
  return (
    <Box>
      <SubscriptionTitle title={title} />
      <TextField
        value={value}
        placeholder={placeholder}
        onChange={(event) => setValue(event.target.value as string)}
      />
    </Box>
  );
};

const EditSubscription = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { currentShop } = useShopContext();
  const [listCurrency, setListCurrency] = useState<IOptionSelect[]>([]);
  const location = useLocation();
  const [addEmail, setAddEmail] = useState('');
  const id = location.pathname.split('/')[4];
  const [subscription, setSubscription] = useState<IEditSubscription>({
    order_id: '',
    order_description: '',
    currency: '',
    amount: '',
    interval_day: '',
    customers: [] as ICustomer[],
  });
  const [emailList, setEmailList] = useState<ICustomer[]>([]);

  const { mutate: getSubscription } = useMutation(
    subscriptionService.useGetSubscriptionWithId
  );

  const { mutate: currenciesList } = useMutation(
    subscriptionService.useGetCurrencies
  );

  const { mutate: UpdateSubscription } = useMutation(
    subscriptionService.useUpdateSubscription
  );

  useEffect(() => {
    getSubscription(
      { params: { id, idShop: currentShop?.id } },
      {
        onSuccess: ({ data }) => {
          const updatedEmailList: ICustomer[] = data.customers.map(
            (item: ICustomer) => ({
              email: item.email,
            })
          );

          setEmailList(updatedEmailList);
          setSubscription({
            order_id: data.order_id,
            order_description: data.order_description,
            currency: data.currency,
            amount: data.amount,
            interval_day: data.interval_day,
            customers: updatedEmailList,
          });
        },
      }
    );
  }, []);
  useEffect(() => {
    currenciesList(
      {
        id: currentShop?.id,
        params: {
          limit: 20,
          offset: 0,
        },
      },
      {
        onSuccess: ({ data }) => {
          setSubscription((prevState) => ({
            ...prevState,
            currency: data.results[0].currency_name,
          }));
          data.results.map((item: any) =>
            setListCurrency((prevState) => [
              ...prevState,
              {
                label: item.currency_name,
                value: item.currency_name,
              },
            ])
          );
        },
      }
    );
  }, []);

  useEffect(() => {
    setSubscription((prevState) => ({
      ...prevState,
      customers: emailList,
    }));
  }, [emailList]);
  const updateSubscription = () => {
    UpdateSubscription(
      {
        params: { id, idShop: currentShop?.id },
        body: subscription,
      },
      {
        onSuccess: ({ data }) => {
          navigate('/invoice-tools/subscriptions');
          toast.success('Edited successfully');
        },
      }
    );
  };

  const handleFileChange = (event: any) => {
    const file = event.target.files[0];
    const reader = new FileReader();

    reader.onload = function (e: any) {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      jsonData.slice(1).map((item: any) =>
        setSubscription((prevState) => ({
          ...prevState,
          customers: [
            ...prevState.customers,
            {
              email: item.toString(),
            },
          ],
        }))
      );
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <Box mt={3} mb={5}>
      <Box
        display="flex"
        pb={2}
        sx={{ cursor: 'pointer' }}
        onClick={() => navigate('/invoice-tools/subscriptions')}
      >
        <SvgIcon>
          <ArrowLeft />
        </SvgIcon>
        <Typography variant="largeBold">Subscriptions</Typography>
      </Box>
      <Divider />
      <Box mt={2}>
        <ZionBaseCard
          title="analytics.subscription.editSubscription"
          description="analytics.subscription.create.describe"
          moreDescription={t('analytics.subscription.moreDescribe')}
          isLine={false}
        >
          <Box
            padding={3}
            display="flex"
            flexDirection="column"
            gap={2}
            width={{ lg: '40%', xs: '100%' }}
          >
            <FieldSubscription
              title={t('global.orderId')}
              placeholder="Please Enter"
              value={subscription?.order_id}
              setValue={(event) => {
                setSubscription((prevState) => ({
                  ...prevState,
                  order_id: event,
                }));
              }}
            />
            <FieldSubscription
              title={t('global.orderDescription')}
              placeholder="Please Enter"
              value={subscription?.order_description}
              setValue={(event) => {
                setSubscription((prevState) => ({
                  ...prevState,
                  order_description: event,
                }));
              }}
            />
            <Box>
              <SubscriptionTitle title="Pay currency" />
              <ZionSelect
                options={listCurrency}
                value={subscription?.currency}
                callback={(event) =>
                  setSubscription((prevState: any) => ({
                    ...prevState,
                    currency: event,
                  }))
                }
              />
            </Box>
            <FieldSubscription
              title={`${t('global.price')} (USD)`}
              placeholder="Please Enter"
              value={subscription?.amount}
              setValue={(event) => {
                setSubscription((prevState) => ({
                  ...prevState,
                  amount: event,
                }));
              }}
            />
            <Box>
              <SubscriptionTitle title="Frequency" />
              <ZionSelect
                options={PeriodMonth}
                value={subscription?.interval_day}
                callback={(event) =>
                  setSubscription((prevState: any) => ({
                    ...prevState,
                    interval_day: event,
                  }))
                }
              />
            </Box>
            <Box>
              <SubscriptionTitle
                title={t('analytics.subscription.create.addEmail')}
              />
              <Box display="flex">
                <TextField
                  onChange={(event) => setAddEmail(event.target.value)}
                  placeholder="Please Enter"
                />
              </Box>
              <Box>
                <Button
                  variant="text"
                  onClick={() => {
                    setSubscription((prevState) => ({
                      ...prevState,
                      customers: [
                        ...prevState.customers,
                        {
                          email: addEmail,
                        },
                      ],
                    }));
                    setAddEmail('');
                  }}
                >
                  Add Email
                </Button>
              </Box>
              <Box
                display={subscription.customers.length > 0 ? 'none' : 'block'}
              >
                <TextField
                  sx={{ display: 'none' }}
                  id="contained-button-file"
                  type="file"
                  onChange={(event) => handleFileChange(event)}
                />
                <label htmlFor="contained-button-file">
                  <Button variant="outlined" component="span" size="small">
                    {t('analytics.massPayouts.upload')} CVS File
                  </Button>
                </label>
              </Box>
              {subscription.customers.length > 0 && (
                <TableCreateSubscription
                  isButton={true}
                  cvsList={subscription.customers}
                  setEmailList={setEmailList}
                />
              )}
            </Box>
            <Box display="flex" gap={2}>
              <Button variant="contained" onClick={() => updateSubscription()}>
                {t('analytics.subscription.SaveSubscription')}
              </Button>
              <Button
                variant="text"
                onClick={() => navigate('/invoice-tools/subscriptions')}
              >
                {t('global.cancel')}
              </Button>
            </Box>
          </Box>
        </ZionBaseCard>
      </Box>
    </Box>
  );
};

export default EditSubscription;
