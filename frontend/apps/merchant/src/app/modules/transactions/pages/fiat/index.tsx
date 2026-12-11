import React, {FC, useEffect, useState} from 'react';
import Box from '@mui/material/Box';
import {
  DateSelect,
  FilterContainer,
  ArzSepaarBaseCard, ArzSepaarSelect
} from '@new-arzsepaar/theme-ui';
import Grid from '@mui/material/Grid';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {invoiceLink} from './core/service';
import Pagination from '@mui/material/Pagination';
import {
  IFiatListDto,
  IInvoiceListDto,
  IResponse
} from '@merchant/app/modules/payment-tools/core/model';
import ModalWatchTableItem from './core/component/ModalWatchTableItem';
import TableFiat from './core/component/TableFiat';
import { useMutation } from '@tanstack/react-query';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import Typography from '@mui/material/Typography';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import moment from 'moment-timezone';
import createColumnExcel from '@merchant/core/helper/createColumnExcel';
import { GridSection } from '@merchant/app/modules/transactions/pages/conversions';
import { IOptionItemSelectBox } from '@merchant/app/modules/transactions/core/model';
import { getFormattedNonFiatCurrencies } from 'libs/utils';
import { transactions } from '@merchant/app/modules/transactions/core/services';
import { FiatStatus } from '@merchant/app/modules/transactions/pages/fiat/core/constant';


const Fiat: FC = () => {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const {currentShop, profile} = useShopContext();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [currencyList, setCurrencyList] = useState<IOptionItemSelectBox[]>([]);
  const [currencyTo, setCurrencyTo] = useState<IOptionItemSelectBox[]>([]);
  const [fieldInput, setFieldInput] = useState({
    status: '',
    currency__name: '',
    destination_currency__name: '',
    created_at__gt: '',
    created_at__lt: '',
  });
  const [countFiat, setCountFiat] = useState<number>(0);
  const [informationModal, setInformationModal] = useState<IInvoiceListDto>({
    amount: '',
    commission_paid_by_user: null,
    created_at: '',
    currency: '',
    fee_paid_by_user: null,
    fixed_rate: false,
    id: '',
    modified_at: '',
    order_description: null,
    order_id: null,
    reference: '',
    coin_code: '',
    coin_name: '',
    network_token_standard: ''
  });
  const [fiatList, setFiatList] = useState<IFiatListDto[]>([]);
  const [pagePaginationCurrent, setPagePaginationCurrent] = useState(1);
  const [columnExcel, setColumnExcel] = useState<object[]>([]);
  const { createColumn } = createColumnExcel({ setColumnExcel } );
  const [datePickerState, setDatePickerState] = useState<string[]>([]);
  const {
    mutate: getInvoiceLink,
    isLoading: isLoadingGetInformation,
    data,
  } = useMutation(invoiceLink.useGetInvoiceLinkList);

  const {mutate: getInvoiceLinkForExportExcel, isLoading: isLoadingExcel} =
    useMutation(invoiceLink.useGetInvoiceLinkList);
  const {mutate: getInvoiceLinkForExportPdf, isLoading: isLoadingPdf} =
    useMutation(invoiceLink.useGetInvoiceLinkList);
  // -----------------------------methods------------------------------------
  const fillDataForInvoiceTable = (data: IResponse, count: number) => {
    const fiatList: IInvoiceListDto[] = [];
    data.results.map((item: IInvoiceListDto) => {
      fiatList.push(item);
    });
    if (count > 0) {
      createColumn(data.results[0]);
    }
    setFiatList(fiatList);
    setCountFiat(count);
  };

  const getFiatInformation = (filterParams: object | undefined) => {
    getInvoiceLink(
      {id: currentShop?.id, params: filterParams},
      {
        onSuccess: ({data}) => fillDataForInvoiceTable(data, data.count),
      }
    );
  };

  const clearFilter = () => {
    setFieldInput({
      status: '',
      destination_currency__name: '',
      currency__name: '',
      created_at__gt: '',
      created_at__lt: '',
    });
    setPagePaginationCurrent(1);
    setDatePickerState([]);
    getFiatInformation(undefined);
  };

  // ------------------------------------------------useEffect ----------
  useEffect(() => {
    getFiatInformation(undefined);
  }, [currentShop, currentShop?.id]);
  const [excelData, setExcelData] = useState();
  const downloadExcel = () => {
    getInvoiceLinkForExportExcel(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          reference__icontains: fieldInput.status,
          currency__name: fieldInput.currency__name,
          created_at__gt: fieldInput.created_at__gt,
          created_at__lt: fieldInput.created_at__lt,
        },
      },
      {
        onSuccess: (data) => {
          const invoiceData = data.data.results.map((item:any) => {
            return ({
              ...item,
              created_at: moment(item.created_at).tz(profile.timezone).format('DD MMM YYYY, hh:mm a'),
              modified_at: moment(item.modified_at).tz(profile.timezone).format('DD MMM YYYY, hh:mm a'),
            })
          });
          setExcelData(invoiceData);
        },
      }
    );
  };
  const [dataDownloadPdf, setDataDownloadPdf] = useState();

  const downloadDataPdf = () => {
    getInvoiceLinkForExportPdf(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          reference__icontains: fieldInput.status,
          currency__name: fieldInput.currency__name,
          created_at__gt: fieldInput.created_at__gt,
          created_at__lt: fieldInput.created_at__lt,
        },
      },
      {
        onSuccess: (data) => {
          const pdfData = data.data.results.map((item:any) => {
            return ({
              ...item,
              created_at: moment(item.created_at).tz(profile.timezone).format('DD MMM YYYY, hh:mm a'),
              modified_at: moment(item.modified_at).tz(profile.timezone).format('DD MMM YYYY, hh:mm a'),
            })
          });
          setDataDownloadPdf(pdfData);
        },
      }
    );
  };


  const acceptedDatePicker = () => {
    if (datePickerState.length > 0) {
      setFieldInput((prevState) => ({
        ...prevState,
        created_at__gt: moment(datePickerState[0]?.toString())
          .startOf('day')
          .format(),
        created_at__lt: moment(datePickerState[1]?.toString()).endOf('day').format(),
      }));
    }
  };

  const resetDatePicker = () => {
    setDatePickerState([]);
    setFieldInput(prevState => ({
      ...prevState,
      created_at__gt: '',
      created_at__lt: ''
    }))
  }
  const { mutate: getCurrencies } = useMutation(
    transactions.useGetCurrenciesShop
  );

  useEffect(() => {

    getCurrencies(
      { id: currentShop?.id },
      {
        onSuccess: ({ data }) => {

          const listItemCurrencyFrom: IOptionItemSelectBox[] = [
            { label: 'Currency From', value: '' },
            ...getFormattedNonFiatCurrencies(data.results, "name")
          ];
          const listItemCurrencyTo: IOptionItemSelectBox[] = [
            { label: 'Currency To', value: '' },
            ...getFormattedNonFiatCurrencies(data.results, "name")
          ];

          setCurrencyList(listItemCurrencyFrom);
          setCurrencyTo(listItemCurrencyTo);
        },
      }
    );
  }, [currentShop]);

  return (
    <>
      <ArzSepaarBaseCard
        title={t('Fiat')}
        labelButton={currentShop?.membership?.payments_tools !== 'CHANGE' && currentShop?.membership !== null ? undefined : t('global.create')}
        callBack={() => navigate('/transactions/fiat/create')}
      >
        <Box>
          <FilterContainer
            fileName="FiatReport"
            closeFilter={() => clearFilter()}
            totalCount={countFiat}
            apply={() => getFiatInformation(fieldInput)}
            isLoading={isLoadingGetInformation}
            isLoadingPdf={isLoadingPdf}
            isLoadingExcel={isLoadingExcel}
            dataForDownloadExcel={excelData}
            setDataForDownloadExcel={setExcelData}
            columnsExcel={columnExcel}
            dataForDownloadPdf={dataDownloadPdf}
            dataExportExcel={downloadExcel}
            dataExportPdf={() => downloadDataPdf()}
            applyPdf={() => downloadDataPdf()}
          >
            <Grid container gap={1}>
              <GridSection>
                <ArzSepaarSelect
                  options={FiatStatus}
                  value={fieldInput.status}
                  callback={(e) =>
                    setFieldInput({
                      ...fieldInput,
                      status: e as string,
                    })
                  }
                />
              </GridSection>
              {/*<GridSection>*/}
              {/*  <ArzSepaarSelect*/}
              {/*    options={currencyList}*/}
              {/*    value={fieldInput.currency__name}*/}
              {/*    callback={(e) =>*/}
              {/*      setFieldInput({*/}
              {/*        ...fieldInput,*/}
              {/*        currency__name: e as string,*/}
              {/*      })*/}
              {/*    }*/}
              {/*  />*/}
              {/*</GridSection>*/}
              {/*<GridSection>*/}
              {/*  <ArzSepaarSelect*/}
              {/*    options={currencyTo}*/}
              {/*    value={fieldInput.destination_currency__name}*/}
              {/*    callback={(e) =>*/}
              {/*      setFieldInput({*/}
              {/*        ...fieldInput,*/}
              {/*        destination_currency__name: e as string,*/}
              {/*      })*/}
              {/*    }*/}
              {/*  />*/}
              {/*</GridSection>*/}
              <Grid item xs={12} lg={5} xl={3.5}>
                <DateSelect
                  applySelectDatePicker={acceptedDatePicker}
                  resetSelectDatePicker={resetDatePicker}
                  setDatePicker={setDatePickerState}
                  datePickerVal={datePickerState}
                />
              </Grid>
            </Grid>
          </FilterContainer>
        </Box>
        <TableFiat
          fiatList={fiatList}
          setInformationModal={(item) => setInformationModal(item)}
          setIsOpen={() => setIsOpen(true)}
          isLoading={isLoadingGetInformation}
        />
        {data?.data.count === 0 && !isLoadingGetInformation && (
          <Box textAlign="left" padding="0 0 20px 20px">
            <Typography
              variant="xMedium"
              color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
            >
              {t('global.NoDataYet')}
            </Typography>
          </Box>
        )}
      </ArzSepaarBaseCard>
      <ModalWatchTableItem
        itemsModal={informationModal}
        setIsOpen={setIsOpen}
        isOpen={isOpen}
      />
      <Box mt={1}>
        {data?.data.count > 0 && !isLoadingGetInformation && (
          <Pagination
            shape="rounded"
            onChange={(event, page) => {
              setPagePaginationCurrent(page);
              setFieldInput((prevFilterField) => {
                const newFilterField = {
                  ...prevFilterField,
                  offset: (page - 1) * 10,
                };
                getFiatInformation(newFilterField);
                return newFilterField;
              });
            }}
            count={Math.ceil(countFiat / 10)}
            page={pagePaginationCurrent}
            disabled={isLoadingGetInformation}
          />
        )}
      </Box>
    </>
  );
};

export default Fiat;
