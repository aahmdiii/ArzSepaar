import React, { FC, useState } from 'react';
import Box from '@mui/material/Box';
import SvgIcon from '@mui/material/SvgIcon';
import ArrowLeft from '@new-zion/assets/svg/arrow-left.svg';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { WarningContainer, ZionBaseCard } from '@new-zion/theme-ui';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';
import { ZionColor } from '@mui/material/styles/createPalette';
import { useTranslation } from 'react-i18next';
import readXlsxFile from 'read-excel-file';
import TextField from '@mui/material/TextField';
import TableMassPayouts from '@merchant/app/modules/payment-tools/pages/create-mass-withdraw/component/TableMassPayouts';
import { useMutation } from '@tanstack/react-query';
import { massWithdrawals } from '@merchant/app/modules/payment-tools/core/service';
import { IReadExcel } from '@merchant/app/modules/payment-tools/core/model';
import OTP from '@merchant/app/modules/payment-tools/core/components/OTP';
import { columnsExcel, excelTemplate } from '@merchant/app/modules/payment-tools/core/constant';
import { toast } from 'react-toastify';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import ExcelJS from 'exceljs';

const NewMassPayouts: FC = () => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Sheet1');
  worksheet.columns = columnsExcel;

  const { currentShop } = useShopContext();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [readerCsv, setReaderCsv] = useState<IReadExcel[]>([]);
  const [isOpenModalOtp, setIsOpenModalOtp] = useState<boolean>(false);
  const { mutate: sendCvs } = useMutation(
    massWithdrawals.usePostMassPayoutCreate
  );
  const handleExport = () => {
    worksheet.addRow(excelTemplate[0]);
    workbook.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'Template';
      link.click();
      toast.success('Successfully downloaded');
    });
  };
  const handleFileChange = (event: any) => {
    setReaderCsv([]);
    readXlsxFile(event.target.files[0]).then((rows) => {
      rows.slice(1).map((item: any) => {
        setReaderCsv((prevState) => [
          ...prevState,
          {
            currency: item[0].toString(),
            amount: item[3].toString(),
            address: item[1].toString(),
            note: item[2].toString(),
          },
        ]);
      });
    })
  };

  const createMassPayouts = (event: string) => {
    sendCvs(
      {
        id: currentShop?.id as string,
        body: {
          withdrawals: readerCsv,
          token: event,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Create mass withdraw');
          setIsOpenModalOtp(false);
          navigate('/payment-tools/mass-withdrawals');
        },
      }
    );
  };

  return (
    <Box mt={3} mb={5}>
      <Box
        display="flex"
        pb={2}
        sx={{ cursor: 'pointer' }}
        onClick={() => navigate('/payment-tools/mass-withdrawals')}
      >
        <SvgIcon>
          <ArrowLeft />
        </SvgIcon>
        <Typography variant="largeBold">
          {t('massWithdrawal.title')}
        </Typography>
      </Box>
      <Divider />
      <Box mt={2}>
        <ZionBaseCard
          title="massWithdrawal.newMass"
          description="massWithdrawal.newMassDescribe"
          moreDescription={t('massWithdrawal.newMassMoreDescription')}
          isLine={false}
        >
          <Box py={3}>
            <Box px={2}>
              <WarningContainer>
                <Box display="flex" flexDirection="column">
                  <Typography variant="xLarge">
                    {t('global.important')}
                  </Typography>
                  <Typography variant="medium">
                    {t('massWithdrawal.importantDescribe')}
                    <Typography
                      variant="smallSemiBold"
                      color={(theme) =>
                        (theme.palette.success as ZionColor)['400']
                      }
                    >
                      &nbsp; support@zionpayment.com
                    </Typography>
                  </Typography>
                </Box>
              </WarningContainer>
            </Box>
            <Box mt={2} display="flex" flexDirection="column" px={3}>
              <Typography variant="smallSemiBold">
                {t('massWithdrawal.noticeDescription')}
              </Typography>
              <Box>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => handleExport()}
                >
                  {t('massWithdrawal.downloadTemplate')}
                </Button>
              </Box>
            </Box>
            <Box mt={2} display="flex" flexDirection="column">
              <Box px={3}>
                <Typography variant="xLarge">
                  {t('massWithdrawal.uploadCv')}
                </Typography>
                <Box display={readerCsv.length > 0 ? 'none' : 'block'}>
                  <TextField
                    sx={{ display: 'none' }}
                    id="contained-button-file"
                    type="file"
                    onChange={(event) => handleFileChange(event)}
                  />
                  <label htmlFor="contained-button-file">
                    <Button variant="outlined" component="span">
                      {t('massWithdrawal.upload')}
                    </Button>
                  </label>
                </Box>
                <Box display={readerCsv.length > 0 ? 'block' : 'none'} mt={3}>
                  <Typography variant="largeBold">Payout List</Typography>
                </Box>
              </Box>
              {readerCsv.length > 0 && <TableMassPayouts cvsList={readerCsv} />}
            </Box>
            <Box display="flex" gap={2} mt={4} px={3}>
              <Button
                variant="contained"
                disabled={readerCsv.length === 0}
                onClick={() => setIsOpenModalOtp(true)}
              >
                {t('massWithdrawal.process')}
              </Button>

              <Button
                variant="text"
                onClick={() => navigate('/payment-tools/mass-withdrawals')}
              >
                {t('global.cancel')}
              </Button>
            </Box>
          </Box>
        </ZionBaseCard>
      </Box>
      <OTP
        sendOtp={(event) => createMassPayouts(event)}
        isOpenModalOtp={isOpenModalOtp}
        setIsOpenModalOtp={setIsOpenModalOtp}
      />
    </Box>
  );
};

export default NewMassPayouts;
