import React, {FC, useEffect, useState} from 'react';
import {FilterContainer, ZionSelect} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import {conversionsTransactionStatus} from '@merchant/app/modules/transactions/core/constant';
import {GridContainer} from '@merchant/app/modules/transactions/pages/payments';
import {useMutation} from '@tanstack/react-query';
import {transactions} from '@merchant/app/modules/transactions/core/services';
import {ICurrenciesItem, IOptionItemSelectBox, ITableConversions} from '@merchant/app/modules/transactions/core/model';
import TableConversions from '@merchant/app/modules/transactions/pages/conversions/components/TableConversions';
import Pagination from '@mui/material/Pagination';
import {useShopContext} from '@merchant/core/context/ShopProvider';


const Conversions:FC = () => {
  const { currentShop } = useShopContext();
  const [ fieldInput, setFieldInput ] = useState({
    status: '',
    currency__coin__code: '',
    destination_currency__coin__code: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const { mutate:getCurrencies  } = useMutation(transactions.useGetCurrenciesShop);
  const { mutate: getConversions, isLoading: isLoadingData } = useMutation(transactions.useGetConversions);
  const [ conversionsList, setConversionsList ] = useState<ITableConversions[]>([]);
  const [ currencyList, setCurrencyList ] = useState<IOptionItemSelectBox[]>([]);
  const [ currencyTo, setCurrencyTo ] = useState<IOptionItemSelectBox[]>([]);
  const [ countPage, setCountPage ] = useState(0);
  const getConversionsTransactions = (filterParams: object | undefined) => {
    getConversions({ id: currentShop?.id, params: filterParams }, {
      onSuccess: ({data}) => {
        setConversionsList(data.results);
        setCountPage(data.count);
      }
    })
  }

  const clearFilter = () => {
    setFieldInput({
      status: '',
      destination_currency__coin__code: '',
      currency__coin__code: ''
    });
    setCurrentPage(1);
    getConversionsTransactions(undefined)
  };

  const applyFilter = () => {
    setFieldInput((prevFilterField) => {
      const newFilterField = {
        ...prevFilterField,
        offset: 0,
        limit: 10
      };
      getConversionsTransactions(newFilterField);
      return newFilterField;
    });
    setCurrentPage(1);
  }

  useEffect(() => {
    getConversionsTransactions(undefined);
    getCurrencies({ id: currentShop?.id }, {
      onSuccess: ({ data }) => {
        const listItemCurrencyFrom:IOptionItemSelectBox[] = [];
        const listItemCurrencyTo:IOptionItemSelectBox[] = [];
        listItemCurrencyFrom.push({
          label: 'Currency From',
          value: ''
        });
        listItemCurrencyTo.push({
          label: 'Currency To',
          value: ''
        });
        data.results.map((item: ICurrenciesItem) => {
          listItemCurrencyFrom.push({
            label: item.currency_name,
            value: item.currency_name
          });
          listItemCurrencyTo.push({
            label: item.currency_name,
            value: item.currency_name
          });
        })
        setCurrencyList(listItemCurrencyFrom);
        setCurrencyTo(listItemCurrencyTo);
      }
    })
  }, [currentShop]);
  return (
    <>
      <FilterContainer fileName='PaymentsReport' closeFilter={() => clearFilter()} totalCount={countPage} apply={() => applyFilter()} isLoading={isLoadingData}>
        <Box display="flex" flexDirection="column" gap={2}>
          <Box display="flex" gap={2} flexWrap="wrap">
            <Grid container spacing={2}>
              <GridContainer>
                <ZionSelect options={conversionsTransactionStatus} value={fieldInput.status} callback={(e) => setFieldInput({
                  ...fieldInput,
                  status: e as string
                })} />
              </GridContainer>
              <GridContainer>
                <ZionSelect options={currencyList} value={fieldInput.currency__coin__code} callback={(e)=> setFieldInput({
                  ...fieldInput,
                  currency__coin__code: e as string
                })} />
              </GridContainer>
              <GridContainer>
                <ZionSelect options={currencyTo} value={fieldInput.destination_currency__coin__code} callback={(e) => setFieldInput({
                  ...fieldInput,
                  destination_currency__coin__code: e as string
                })} />
              </GridContainer>
            </Grid>
          </Box>
          {/* date Picker Input */}
          {/* <Box display="flex" gap={2} flexWrap="wrap">*/}
          {/*  <Grid container spacing={2}>*/}
          {/*    <GridContainer>*/}
          {/*      <ZionSelect options={paymentsTransactionsFixedRate} value={selectBoxSecond} callback={(e)=> setSelectBoxSecond(e)} />*/}
          {/*    </GridContainer>*/}
          {/*    <Grid item xs={12} lg={12} xl={3}>*/}
          {/*      <TextField placeholder="Reference" />*/}
          {/*    </Grid>*/}
          {/*  </Grid>*/}
          {/* </Box>*/}
        </Box>
      </FilterContainer>
      <TableConversions conversionsList={conversionsList} isLoading={isLoadingData} />
      {countPage > 0 &&
        <Pagination
          shape="rounded"
          count={Math.ceil(countPage / 10)}
          sx={{ my:2 }}
          disabled={isLoadingData}
          page={currentPage}
          onChange={(event, page) => {
            setFieldInput((prevFilterField) => {
              const newFilterField = {
                ...prevFilterField,
                offset: (page - 1) * 10,
              };
              getConversionsTransactions(newFilterField);
              return newFilterField;
            });
            setCurrentPage(page)
          }}
        />
      }
    </>
  )
}

export default Conversions;
