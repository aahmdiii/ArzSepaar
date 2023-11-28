import React, { FC, useEffect, useState } from 'react';
import { ZionBaseCard, ZionSelect } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TableCommission from '@merchant/app/modules/settings/pages/payments/core/components/TableCommission';
import { ISelectBoxCard, ITableCommissionTableCell } from './core/model';
import { optionsSelect } from './core/constant';
import { useTranslation } from 'react-i18next';
import { settingPaymentService } from '@merchant/app/modules/settings/core/service';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import Skeleton from '@mui/material/Skeleton';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import SvgIcon from '@mui/material/SvgIcon';
import Question from '@new-zion/assets/svg/question.svg';
import Tooltip from '@mui/material/Tooltip';
import { ZionColor } from '@mui/material/styles/createPalette';

export const SelectBoxCard: FC<ISelectBoxCard> = ({
  title,
  optionsSelect,
  callback,
  description,
  value,
  isLoading,
  tooltipText,
}) => {
  return (
    <Box mb={2}>
      <Box display="flex" alignItems="center">
        <Typography variant="largeBold">{title}</Typography>
        <Tooltip
          sx={{ padding: '10px' }}
          title={
            <Typography
              variant="xxSmallMedium"
              color={(theme) => (theme.palette.tertiary as ZionColor)['main']}
            >
              {tooltipText}
            </Typography>
          }
          arrow
        >
          <SvgIcon sx={{ width: '20px', height: '20px', marginLeft: '5px' }}>
            <Question />
          </SvgIcon>
        </Tooltip>
      </Box>
      <Box width={{ lg: '30%', xs: '100%' }} my={1}>
        {isLoading ? (
          <Skeleton height="45px" />
        ) : (
          <ZionSelect
            options={optionsSelect}
            value={value}
            callback={callback}
          />
        )}
      </Box>
      <Typography
        variant="xxSmallMedium"
        color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
      >
        {description}
      </Typography>
    </Box>
  );
};

const Payments: FC = () => {
  const { currentShop } = useShopContext();
  const { t } = useTranslation();
  const [markup, setMarkUp] = useState<string>('');
  const [covering, setCovering] = useState<string>('');
  const { mutate: updateShopOverPaid, isLoading: overPaidLoading } =
    useMutation(settingPaymentService.useUpdateShop);
  const { mutate: updateShopUnderPaid, isLoading: underPaidLoading } =
    useMutation(settingPaymentService.useUpdateShop);
  const { mutate: getCurrencies, isLoading: isLoadingCurrency } = useMutation(
    settingPaymentService.useGetCurrenciesShop
  );
  const { mutate: updateService, isLoading: isServiceLoading } = useMutation(
    settingPaymentService.useUpdateShopCurrencies
  );
  const { mutate: updateNetwork, isLoading: isNetworkLoading } = useMutation(
    settingPaymentService.useUpdateShopCurrencies
  );
  const [currenciesList, setCurrenciesList] = useState<
    ITableCommissionTableCell[]
  >([]);
  const changeMarkup = (event: string) => {
    updateShopOverPaid(
      {
        id: currentShop?.id as string,
        payload: {
          overpaid_threshold: event,
        },
      },
      {
        onSuccess: ({ data }) => {
          setMarkUp(event);
          toast.success('Markup has successfully update');
        },
      }
    );
  };
  const changeOverpaid = (event: string) => {
    updateShopUnderPaid(
      {
        id: currentShop?.id as string,
        payload: {
          underpaid_threshold: event,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Markup has successfully update');
          setCovering(event);
        },
      }
    );
  };
  const changeNetworkCommission = (
    itemCommission: ITableCommissionTableCell,
    event: boolean
  ) => {
    currenciesList.forEach((item) => {
      if (item.id === itemCommission.id) {
        updateNetwork(
          {
            id: currentShop?.id,
            currenciesId: itemCommission.id,
            payload: {
              fee_paid_by_user: event,
            },
          },
          {
            onSuccess: ({ data }) => {
              toast.success('Updated currency');
              item.fee_paid_by_user = event;
            },
          }
        );
      }
    });
  };
  const changeServiceVal = (
    itemCommission: ITableCommissionTableCell,
    event: boolean
  ) => {
    currenciesList.forEach((item) => {
      if (item.id === itemCommission.id) {
        updateService(
          {
            id: currentShop?.id,
            currenciesId: itemCommission.id,
            payload: {
              commission_paid_by_user: event,
            },
          },
          {
            onSuccess: ({ data }) => {
              toast.success('Updated currency');
              item.commission_paid_by_user = event;
            },
          }
        );
      }
    });
  };

  // -------------  useEffect ---------------------
  useEffect(() => {
    setMarkUp(currentShop?.overpaid_threshold as string);
    setCovering(currentShop?.underpaid_threshold as string);
  }, [currentShop]);

  useEffect(() => {
    getCurrencies(
      { id: currentShop?.id as string },
      {
        onSuccess: ({ data }) => {
          setCurrenciesList(data.results);
        },
      }
    );
  }, []);

  return (
    <>
      <ZionBaseCard
        title={t('settings.payments.title')}
        description={t('settings.payments.description')}
        moreDescription={t('settings.payments.moreDescription')}
      >
        <Box paddingX={3} paddingTop={3}>
          <Box display="flex" flexDirection="column">
            <SelectBoxCard
              title={t('settings.payments.paymentMarkup')}
              description={t('settings.payments.paymentMarkupDescription')}
              callback={(event) => changeMarkup(event as string)}
              optionsSelect={optionsSelect}
              value={markup as string}
              isLoading={overPaidLoading}
              tooltipText="Lorem Ipsum is simply dummy text of the printing and typesetting industry.
           Lorem Ipsum has been the industry's standard dummy text ever since the 1500s,
           when an unknown printer took a galley of type and scrambled it to make a type specimen book.
           It has survived not only five centuries, but also the leap into electronic typesetting,
           remaining essentially unchanged."
            />
            <SelectBoxCard
              title={t('settings.payments.paymentCovering')}
              description={t('settings.payments.paymentCoveringDescription')}
              callback={(event) => changeOverpaid(event as string)}
              optionsSelect={optionsSelect}
              value={covering as string}
              isLoading={underPaidLoading}
              tooltipText="Lorem Ipsum is simply dummy text of the printing and typesetting industry.
           Lorem Ipsum has been the industry's standard dummy text ever since the 1500s,
           when an unknown printer took a galley of type and scrambled it to make a type specimen book.
           It has survived not only five centuries, but also the leap into electronic typesetting,
           remaining essentially unchanged."
            />
          </Box>
        </Box>
      </ZionBaseCard>
      <Box mb={3}>
        <TableCommission
          currenciesList={currenciesList}
          changeNetworkVal={(itemCommission, event) =>
            changeNetworkCommission(itemCommission, event as boolean)
          }
          changeServiceVal={(itemCommission, event) =>
            changeServiceVal(itemCommission, event as boolean)
          }
          isNetworkLoading={isNetworkLoading}
          isServiceLoading={isServiceLoading}
          isLoadingTable={isLoadingCurrency}
        />
      </Box>
    </>
  );
};

export default Payments;
