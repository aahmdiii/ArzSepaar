import Box from '@mui/material/Box';
import SvgIcon from '@mui/material/SvgIcon';
import ArrowLeft from '@new-zion/assets/svg/arrow-left.svg';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import {ZionBaseCard, ZionSelect} from '@new-zion/theme-ui';
import SubscriptionTitle from '@merchant/app/modules/invoice/pages/subscribtion/components/SubscriptionTitle';
import {PeriodMonth} from '@merchant/app/modules/invoice/pages/subscribtion/core/constant';
import Button from '@mui/material/Button';
import React, {FC, useEffect, useState} from 'react';
import TextField from '@mui/material/TextField';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import * as XLSX from 'xlsx';
import {useMutation} from '@tanstack/react-query';
import {subscriptionService} from '@merchant/app/modules/invoice/core/service';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import {ICustomer} from '@merchant/app/modules/invoice/core/model';
import TableCreateSubscription
  from '@merchant/app/modules/invoice/pages/subscribtion/components/TableCreateSubscription';
import {IOptionSelect} from '@merchant/app/modules/settings/core/model';
import {toast} from 'react-toastify';
import Question from '@new-zion/assets/svg/question.svg';
import Tooltip from '@mui/material/Tooltip';
import {ZionColor} from '@mui/material/styles/createPalette';
import CircularProgress from '@mui/material/CircularProgress';

export interface IFieldSubscription {
  title: string;
  placeholder: string;
  setValue: (event: string) => void;
  tooltipTitle?: string;
  multiline?: boolean;
  rows?: number;
}

export const FieldSubscription: FC<IFieldSubscription> = ({
  title,
  placeholder,
  setValue,
  tooltipTitle,
  multiline,
  rows,
}) => {
  return (
    <Box>
      <Box display="flex" alignItems="center">
        <SubscriptionTitle title={title}/>
        {/* {tooltipTitle && ( */}
        {/*  // <Tooltip */}
        {/*  //   title={ */}
        {/*  //     <Typography */}
        {/*  //       variant="xxSmallMedium" */}
        {/*  //       color={(theme) => (theme.palette.tertiary as ZionColor)['main']} */}
        {/*  //     > */}
        {/*  //       {tooltipTitle} */}
        {/*  //     </Typography> */}
        {/*  //   } */}
        {/*  //   arrow */}
        {/*  // > */}
        {/*  //   <SvgIcon sx={{width: '16px', height: '16px', marginLeft: '5px'}}> */}
        {/*  //     <Question/> */}
        {/*  //   </SvgIcon> */}
        {/*  // </Tooltip> */}
        {/* )} */}
      </Box>
      <TextField
        placeholder={placeholder}
        onChange={(event) => setValue(event.target.value as string)}
        multiline={multiline}
        rows={rows}
      />
    </Box>
  );
};

const CreateSubscription = () => {
  const navigate = useNavigate();
  const {t} = useTranslation();
  const {currentShop} = useShopContext();
  const [listCurrency, setListCurrency] = useState<IOptionSelect[]>([]);
  const [addEmail, setAddEmail] = useState('');
  const [createNewSubscriptionField, setCreateNewSubscriptionField] = useState({
    interval_day: 30,
    currency: '',
    amount: '',
    title: '',
    order_id: '',
    order_description: '',
    customers: [] as ICustomer[],
  });
  const {mutate: createNewSubscriptions, isLoading} = useMutation(
    subscriptionService.useCreateSubscription
  );

  const handleFileChange = (event: any) => {
    const file = event.target.files[0];
    const reader = new FileReader();

    reader.onload = function (e: any) {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, {type: 'array'});
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, {header: 1});
      jsonData.slice(1).map((item: any) => {
        setCreateNewSubscriptionField((prevState) => ({
          ...prevState,
          customers: [
            ...prevState.customers,
            {
              email: item.toString(),
            },
          ],
        }));
      });
    };
    reader.readAsArrayBuffer(file);
  };

  const createSubscription = () => {
    createNewSubscriptions(
      {
        id: currentShop?.id,
        payload: createNewSubscriptionField,
      },
      {
        onSuccess: ({data}) => {
          toast.success('Create New subscription success');
          navigate('/payment-tools/subscriptions');
        },
      }
    );
  };

  const {mutate: getCurrenciesList} = useMutation(
    subscriptionService.useGetCurrencies
  );
  useEffect(() => {
    getCurrenciesList(
      {
        id: currentShop?.id,
        params: {
          limit: 20,
          offset: 0,
        },
      },
      {
        onSuccess: ({data}) => {
          setCreateNewSubscriptionField((prevState) => ({
            ...prevState,
            currency: data.results[0].name,
          }));
          data.results.map((item: any) => {
            setListCurrency((prevState) => [
              ...prevState,
              {
                label: item.name,
                value: item.name,
              },
            ]);
          });
        },
      }
    );
  }, []);

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleAddEmail = () => {
    if (!addEmail.trim()) {
      toast.error('Please enter an email');
      return;
    }
    if (!isValidEmail(addEmail)) {
      toast.error('Please enter a valid email.');
      return;
    }
    if (createNewSubscriptionField.customers.some((customer) => customer.email === addEmail)) {
      toast.error('This email has already been added.');
      return;
    }
    setCreateNewSubscriptionField((prevState) => ({
      ...prevState,
      customers: [
        ...prevState.customers,
        {
          email: addEmail,
        },
      ],
    }));
    setAddEmail('');
  };

  return (
    <Box mt={3} mb={5}>
      <Box
        display="flex"
        pb={2}
        sx={{cursor: 'pointer'}}
        onClick={() => navigate('/payment-tools/subscriptions')}
      >
        <SvgIcon>
          <ArrowLeft/>
        </SvgIcon>
        <Typography variant="largeBold">Subscriptions</Typography>
      </Box>
      <Divider/>
      <Box mt={2}>
        <ZionBaseCard
          title="subscription.create.title"
          description="subscription.create.describe"
          moreDescription={t('subscription.moreDescribe')}
          isLine={false}
        >
          <Box
            padding={3}
            display="flex"
            flexDirection="column"
            gap={2}
            width={{lg: '40%', xs: '100%'}}
          >
            <FieldSubscription
              title={t('global.orderId')}
              placeholder={t('global.orderId')}
              setValue={(event) => {
                setCreateNewSubscriptionField((prevState) => ({
                  ...prevState,
                  order_id: event,
                }));
              }}
            />
            <FieldSubscription
              title={t('global.orderDescription')}
              placeholder={t(
                'invoiceTools.createInvoice.placeholderDescription'
              )}
              setValue={(event) => {
                setCreateNewSubscriptionField((prevState) => ({
                  ...prevState,
                  order_description: event,
                }));
              }}
              multiline={true}
              rows={5}
            />
            <Box>
              <SubscriptionTitle title="Currency"/>
              <ZionSelect
                value={createNewSubscriptionField.currency}
                options={listCurrency}
                callback={(event) =>
                  setCreateNewSubscriptionField((prevState) => ({
                    ...prevState,
                    currency: event as string,
                  }))
                }
              />
            </Box>
            <FieldSubscription
              title={`${createNewSubscriptionField.currency} ${t('global.amount')}`}
              placeholder="0.000000"
              setValue={(event) => {
                setCreateNewSubscriptionField((prevState) => ({
                  ...prevState,
                  amount: event,
                }));
              }}
            />
            <Box>
              <SubscriptionTitle title={t('subscription.frequency')}/>
              <ZionSelect
                options={PeriodMonth}
                value={createNewSubscriptionField.interval_day}
                callback={(event) => {
                  setCreateNewSubscriptionField((prevState) => ({
                    ...prevState,
                    interval_day: event as number,
                  }));
                }}
              />
            </Box>
            <FieldSubscription
              title={t('subscription.create.emailSubject')}
              placeholder={t('subscription.create.planName')}
              setValue={(event) => {
                setCreateNewSubscriptionField((prevState) => ({
                  ...prevState,
                  title: event,
                }));
              }}
              tooltipTitle="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
            />
            <Box>
              <SubscriptionTitle
                title={t('subscription.create.addEmail')}
              />
              <Box display="flex">
                <TextField
                  onChange={(event) => setAddEmail(event.target.value)}
                  placeholder={t('subscription.create.pleaseEnter')}
                  value={addEmail}
                />
              </Box>
              <Box>
                <Button
                  onClick={handleAddEmail}
                >
                  {t('subscription.create.addEmail')}
                </Button>
              </Box>
              <Box
                display={
                  createNewSubscriptionField.customers.length > 0
                    ? 'none'
                    : 'block'
                }
              >
                <TextField
                  sx={{display: 'none'}}
                  id="contained-button-file"
                  type="file"
                  onChange={(event) => handleFileChange(event)}
                />
                <Box display="flex" alignItems="center">
                  <label htmlFor="contained-button-file">
                    <Button variant="outlined" component="span" size="small">
                      {t('massWithdrawal.upload')} CVS {t('subscription.create.file')}
                    </Button>
                  </label>
                  {/* <Tooltip */}
                  {/*  title={ */}
                  {/*    <Typography */}
                  {/*      variant="xxSmallMedium" */}
                  {/*      color={(theme) => */}
                  {/*        (theme.palette.tertiary as ZionColor)['main'] */}
                  {/*      } */}
                  {/*    > */}
                  {/*      Lorem ipsum dolor sit amet, consectetur adipiscing elit. */}
                  {/*    </Typography> */}
                  {/*  } */}
                  {/*  arrow */}
                  {/* > */}
                  {/*  <SvgIcon */}
                  {/*    sx={{ */}
                  {/*      width: '20px', */}
                  {/*      height: '20px', */}
                  {/*      marginLeft: '5px', */}
                  {/*      marginTop: '14px', */}
                  {/*    }} */}
                  {/*  > */}
                  {/*    <Question /> */}
                  {/*  </SvgIcon> */}
                  {/* </Tooltip> */}
                </Box>
              </Box>
              {createNewSubscriptionField.customers.length > 0 && (
                <TableCreateSubscription
                  cvsList={createNewSubscriptionField.customers}
                />
              )}
            </Box>
            <Box display="flex" gap={2}>
              <Button variant="contained" onClick={() => createSubscription()}>
                {isLoading ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  t('subscription.create.createSubscription')
                )}
              </Button>
              <Button
                variant="text"
                onClick={() => navigate('/payment-tools/subscriptions')}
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

export default CreateSubscription;
