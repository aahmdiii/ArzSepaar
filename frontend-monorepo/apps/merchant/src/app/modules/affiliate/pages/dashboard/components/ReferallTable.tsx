import React, { FC, ReactNode, useEffect, useState } from 'react';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import {
  FilterContainer,
  TableList,
  TableRowsLoader,
  ZionSelect,
} from '@new-zion/theme-ui';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import TableCell from '@mui/material/TableCell';
import Pagination from '@mui/material/Pagination';
import TableRow from '@mui/material/TableRow';
import { useTranslation } from 'react-i18next';
import { referralTableHeader } from '../core/constant';
import { useMutation } from '@tanstack/react-query';
import { affiliateService } from '../../../core/services';
import { IReferralTable } from '../core/model';
import Stack from '@mui/material/Stack';
import { level } from '../../../core/constant';
import { IFilterSession } from '../../../core/model';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { ZionColor } from '@mui/material/styles/createPalette';
import StyledContainer from '@merchant/app/modules/affiliate/core/styled/bottom-components';

export interface IGridContainer {
  children: ReactNode;
}

export const GridContainer: FC<IGridContainer> = ({ children }) => {
  return (
    <Grid item xs={12} xl={4}>
      {children}
    </Grid>
  );
};

const ReferralTable: FC = () => {
  const { t } = useTranslation();
  const { currentShop } = useShopContext();
  const [referralData, setReferralData] = useState<IReferralTable[]>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const [inputValues, setInputValues] = useState({
    email__icontains: '',
    level: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getReferral,
    data,
    isLoading: loading,
  } = useMutation(affiliateService.useAffiliateReferral);
  useEffect(() => {
    getReferral(
      { id: currentShop?.id, params: { limit: 10, offset: 0 } },
      {
        onSuccess: ({ data }) => {
          setReferralData(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        },
      }
    );
  }, []);

  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getReferral(
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          level: inputValues.level,
          email__icontains: inputValues.email__icontains,
        },
      },
      {
        onSuccess: ({ data }) => {
          setReferralData(data?.results);
          setTotalCount(data.count);
        },
      }
    );
    setPage(newPage);
  };

  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };

  const referralsFilter = ({ limit, offset, email, level }: IFilterSession) => {
    getReferral(
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          email__icontains: email,
          level,
        },
      },
      {
        onSuccess: ({ data }) => {
          setReferralData(data?.results);
          setPageCount(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        },
      }
    );
  };

  const filterApply = (email: string, level: string) => {
    referralsFilter({
      limit: 10,
      offset: 0,
      email,
      level,
    });
  };

  const closeFilter = () => {
    setInputValues({
      email__icontains: '',
      level: '',
    });
    filterApply('', '');
  };
  const handleInputChange = (field: string, value: string | number) => {
    setInputValues({ ...inputValues, [field]: value });
  };

  const { mutate: getReferralForExportExcel, isLoading: isLoadingExcel } =
    useMutation(affiliateService.useAffiliateReferral);
  const { mutate: getReferralForExportPdf, isLoading: isLoadingPdf } =
    useMutation(affiliateService.useAffiliateReferral);

  const [excelData, setExcelData] = useState();
  const downloadExcel = () => {
    getReferralForExportExcel(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          level: inputValues.level,
          email__icontains: inputValues.email__icontains,
        },
      },
      {
        onSuccess: (data) => {
          setExcelData(data.data.results);
        },
      }
    );
  };
  const [dataDownloadPdf, setDataDownloadPdf] = useState();

  const downloadDataPdf = () => {
    getReferralForExportPdf(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          level: inputValues.level,
          email__icontains: inputValues.email__icontains,
        },
      },
      {
        onSuccess: (data) => {
          setDataDownloadPdf(data.data.results);
        },
      }
    );
  };

  return (
    <Box>
      <StyledContainer>
        <FilterContainer
          fileName="Referrals"
          apply={() =>
            filterApply(inputValues.email__icontains, inputValues.level)
          }
          closeFilter={() => {
            closeFilter();
          }}
          totalCount={totalCount}
          isLoading={loading}
          isLoadingPdf={isLoadingPdf}
          isLoadingExcel={isLoadingExcel}
          dataForDownload={excelData}
          dataForDownloadPdf={dataDownloadPdf}
          dataExportExcel={() => downloadExcel()}
          dataExportPdf={() => downloadDataPdf()}
          applyPdf={() => downloadDataPdf()}
          applyExcel={() => downloadExcel()}
        >
          <Box display="flex" gap={2} flexWrap="wrap">
            <Grid container spacing={2}>
              <GridContainer>
                <ZionSelect
                  options={level}
                  value={inputValues.level}
                  callback={(e) => handleInputChange('level', e)}
                />
              </GridContainer>
              <GridContainer>
                <TextField
                  placeholder={t('global.email')}
                  value={inputValues.email__icontains}
                  onChange={(e) =>
                    handleInputChange('email__icontains', e.target.value)
                  }
                />
              </GridContainer>
            </Grid>
          </Box>
        </FilterContainer>
        <TableList headerCells={referralTableHeader}>
          {referralData ? (
            referralData?.map((row) => (
              <TableRow key={row.id}>
                <TableCell align="center">{row.level}</TableCell>
                <TableCell align="center">
                  {validateString(row.email)}
                </TableCell>
                <TableCell align="center">{row.transaction_count}</TableCell>
                <TableCell align="center">
                  <Typography variant="xxSmallMedium">
                    {row.total_amount}
                  </Typography>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRowsLoader rowsNum={10} column={4} />
          )}
        </TableList>
        {data?.data.count === 0 && !loading && (
          <Box textAlign="left" padding="0 0 20px 20px">
            <Typography
              variant="xMedium"
              color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
            >
              {t('global.NoDataYet')}
            </Typography>
          </Box>
        )}
      </StyledContainer>
      {data?.data.count > 0 && !loading && (
        <Stack padding="10px">
          <Pagination
            count={pageCount}
            page={page}
            shape="rounded"
            onChange={handleChangePage}
            size="small"
          />
        </Stack>
      )}
    </Box>
  );
};

export default ReferralTable;
