import {FC, useContext, useEffect, useState} from 'react';
import {ZionBaseCard, ZionSelect} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TableCommission from '@merchant/app/modules/settings/pages/payments/core/components/TableCommission';
import {ISelectBoxCard, ITableCommissionTableCell} from './core/model';
import {optionsSelect} from './core/constant';
import {useTranslation} from 'react-i18next';
import {Shop} from '@merchant/app/routing/PrivateRoutes';
import {settingPaymentService} from '@merchant/app/modules/settings/core/service';
import {useMutation} from '@tanstack/react-query';
import {toast} from 'react-toastify';
import Skeleton from '@mui/material/Skeleton';


export const SelectBoxCard:FC<ISelectBoxCard> = ({ title, optionsSelect, callback, description, value, isLoading }) => {
  return (
    <Box mb={2}>
      <Typography variant="largeBold">{title}</Typography>
      <Box width={{ lg: '30%', xs: '100%' }} my={1}>
        {isLoading ? (
          <Skeleton height='45px' />
        ) : (
          <ZionSelect options={optionsSelect} value={value} callback={callback} />
        )}
      </Box>
      <Typography variant="xxSmallBold" color="GrayText">{description}</Typography>
    </Box>
  )
}

const Payments:FC = () => {
  const shopInfo = useContext(Shop);
  const { t } = useTranslation();
  const [ markup, setMarkUp ] = useState<string>('');
  const [covering, setCovering] = useState<string>('');
  const { mutate: updateShopOverPaid, isLoading: overPaidLoading } = useMutation(settingPaymentService.useUpdateShop);
  const { mutate: updateShopUnderPaid, isLoading: underPaidLoading } = useMutation(settingPaymentService.useUpdateShop);
  const { mutate: getCurrencies, isLoading: isLoadingCurrency } = useMutation(settingPaymentService.useGetCurrenciesShop);
  const { mutate: updateService, isLoading: isServiceLoading } = useMutation(settingPaymentService.useUpdateShopCurrencies);
  const { mutate: updateNetwork, isLoading: isNetworkLoading } = useMutation(settingPaymentService.useUpdateShopCurrencies);
  const [ currenciesList, setCurrenciesList ] = useState<ITableCommissionTableCell[]>([]);
  const changeMarkup = (event: string) => {
    updateShopOverPaid({
      id: shopInfo?.id as string,
      payload: {
        overpaid_threshold: event
      }
    }, {
      onSuccess: ({data}) => {
        setMarkUp(event);
        toast.success('Markup has successfully update');
      }
    })
  }
  const changeOverpaid = (event: string) => {
    updateShopUnderPaid({
      id: shopInfo?.id as string,
      payload: {
        underpaid_threshold: event
      }
    }, {
      onSuccess: ({ data }) => {
        toast.success('Markup has successfully update');
        setCovering(event);
      }
    })
  }
  const changeNetworkCommission = (itemCommission: ITableCommissionTableCell, event: boolean) => {
    currenciesList.map((item) => {
      if (item.id === itemCommission.id) {
        updateNetwork({ id: shopInfo?.id, currenciesId: itemCommission.id, payload: {
          fee_paid_by_user: event,
        } }, {
          onSuccess: ({data}) => {
            toast.success('Updated currency')
            item.fee_paid_by_user = event;
          }
        })
      }
    })
  }
  const changeServiceVal = (itemCommission: ITableCommissionTableCell, event: boolean) => {
    currenciesList.map((item) => {
      if (item.id === itemCommission.id) {
        updateService({ id: shopInfo?.id, currenciesId: itemCommission.id, payload: {
          commission_paid_by_user: event,
        } }, {
          onSuccess: ({data}) => {
            toast.success('Updated currency')
            item.commission_paid_by_user = event;
          }
        })
      }
    })
  }

  // -------------  useEffect ---------------------
  useEffect(() => {
    setMarkUp(shopInfo?.overpaid_threshold as string);
    setCovering(shopInfo?.underpaid_threshold as string);
  }, [shopInfo]);

  useEffect(() => {
    getCurrencies({ id: shopInfo?.id as string }, {
      onSuccess: ({data}) => {
        setCurrenciesList(data.results);
      }
    });
  }, []);

  return (
    <>
      <ZionBaseCard title={t('settings.payments.title')} description={t('settings.payments.description')} moreDescription={t('settings.payments.moreDescription')}>
        <Box paddingX={3} paddingTop={3}>
          <Box display="flex" flexDirection="column">
            <SelectBoxCard
              title={t('settings.payments.paymentMarkup')}
              description={t('settings.payments.paymentMarkupDescription')}
              callback={(event) => changeMarkup(event as string)}
              optionsSelect={optionsSelect}
              value={markup as string}
              isLoading={overPaidLoading}
            />
            <SelectBoxCard
              title={t('settings.payments.paymentCovering')}
              description={t('settings.payments.paymentCoveringDescription')}
              callback={(event) => changeOverpaid(event as string)}
              optionsSelect={optionsSelect}
              value={covering as string}
              isLoading={underPaidLoading}
            />
          </Box>
        </Box>
      </ZionBaseCard>
      <Box mb={3}>
        <TableCommission
          currenciesList={currenciesList}
          changeNetworkVal={(itemCommission, event) => changeNetworkCommission(itemCommission, event as boolean)}
          changeServiceVal={(itemCommission, event) => changeServiceVal(itemCommission, event as boolean)}
          isNetworkLoading={isNetworkLoading}
          isServiceLoading={isServiceLoading}
          isLoadingTable={isLoadingCurrency}
        />

      </Box>
    </>
  )
}

export default Payments
