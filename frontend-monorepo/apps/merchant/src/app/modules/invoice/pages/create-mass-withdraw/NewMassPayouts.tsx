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
import * as XLSX from 'xlsx';
import TextField from '@mui/material/TextField';
import TableMassPayouts from '@merchant/app/modules/invoice/pages/create-mass-withdraw/component/TableMassPayouts';
import { useMutation } from '@tanstack/react-query';
import { massWithdrawals } from '@merchant/app/modules/invoice/core/service';
import { IReadExcel } from '@merchant/app/modules/invoice/core/model';
import OTP from '@merchant/app/modules/invoice/core/components/OTP';
import { excelTemplate } from '@merchant/app/modules/invoice/core/constant';
import { toast } from 'react-toastify';
import { useShopContext } from '@merchant/core/context/ShopProvider';

const NewMassPayouts: FC = () => {
  const { currentShop } = useShopContext();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [readerCsv, setReaderCsv] = useState<IReadExcel[]>([]);
  const [isOpenModalOtp, setIsOpenModalOtp] = useState<boolean>(false);
  const { mutate: sendCvs } = useMutation(
    massWithdrawals.usePostMassPayoutCreate
  );
  const handleExport = () => {
    const worksheet = XLSX.utils.aoa_to_sheet(excelTemplate);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet 1');
    XLSX.writeFile(workbook, 'template-mass-withdraw.xlsx');
  };
  const handleFileChange = (event: any) => {
    setReaderCsv([]);
    const file = event.target.files[0];
    const reader = new FileReader();

    reader.onload = function (e: any) {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      jsonData.slice(1).map((item: any) => {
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
    };
    reader.readAsArrayBuffer(file);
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
          {t('analytics.massPayouts.title')}
        </Typography>
      </Box>
      <Divider />
      <Box mt={2}>
        <ZionBaseCard
          title="analytics.massPayouts.newMass"
          description="analytics.massPayouts.newMassDescribe"
          moreDescription={t('analytics.massPayouts.newMassMoreDescription')}
          isLine={false}
        >
          <Box py={3}>
            <Box px={2}>
              <WarningContainer>
                <Box display="flex" flexDirection="column" px={3}>
                  <Typography variant="xLarge">
                    {t('global.important')}
                  </Typography>
                  <Typography variant="medium">
                    {t('analytics.massPayouts.importantDescribe')}
                    <Typography
                      variant="smallSemiBold"
                      color={(theme) =>
                        (theme.palette.success as ZionColor)['400']
                      }
                    >
                      &nbsp; support@zion.ae
                    </Typography>
                  </Typography>
                </Box>
              </WarningContainer>
            </Box>
            <Box mt={2} display="flex" flexDirection="column" px={3}>
              <Typography variant="smallSemiBold">
                {t('analytics.massPayouts.noticeDescription')}
              </Typography>
              <Box>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => handleExport()}
                >
                  {t('analytics.massPayouts.downloadTemplate')}
                </Button>
              </Box>
            </Box>
            <Box mt={2} display="flex" flexDirection="column">
              <Box px={3}>
                <Typography variant="xLarge">
                  {t('analytics.massPayouts.uploadCv')}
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
                      {t('analytics.massPayouts.upload')}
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
                {t('analytics.massPayouts.process')}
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
