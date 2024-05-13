import { useState, FC } from 'react';
import { useTranslation } from 'react-i18next';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { ResultSearch } from '@new-zion/theme-ui';
import { IFilterContainer } from './model';
import ExportPdf from '../export-pdf';
import ExportExcel from '../export-excel';
import { ZionAccordion } from './styled';
import DownloadSvgIcon from '@new-zion/assets/svg/green-icon-download.svg';
import SvgIcon from '@mui/material/SvgIcon';
import Divider from '@mui/material/Divider';

const FilterContainer: FC<IFilterContainer> = ({
  children,
  apply,
  columnsExcel,
  fileName,
  dataExportExcel,
  dataExportPdf,
  closeFilter,
  totalCount,
  isLoadingExcel,
  dataForDownloadPdf,
  dataForDownloadExcel,
  setDataForDownloadExcel,
  isLoadingPdf,
  isLoading,
  isExport = true,
  applyPdf,
  isLine= true
}) => {
  const { t } = useTranslation();
  const [openMenu, setOpenMenu] = useState(null);
  const openExport = (event: any) => {
    setOpenMenu(event.currentTarget);
  };

  const closeExport = () => {
    setOpenMenu(null);
  };

  return (
    <Box>
      <ZionAccordion>
        <AccordionSummary id="panel1a-header">
          <Typography variant="smallMedium">
            {t('global.openFilter')}
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box>{children}</Box>
          <Box
            display="flex"
            justifyContent="space-between"
            width="100%"
            flexWrap="wrap"
            gap={3}
          >
            <Box display="flex" alignItems="center">
              <Box display="flex" gap={2}>
                <Button
                  variant="outlined"
                  onClick={apply}
                  id="apply"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <CircularProgress color="inherit" size={25} />
                  ) : (
                    <Typography variant="small">{t('global.apply')}</Typography>
                  )}
                </Button>
                {isExport && (
                  <Box display="flex">
                    <Button
                      variant="text"
                      onClick={openExport}
                      style={{ border: 'none' }}
                    >
                      <Typography
                        variant="small"
                        color={(theme) => theme.palette.primary.main}
                      >
                        {t('global.export')}
                      </Typography>
                      <SvgIcon sx={{ ml: 1 }}>
                        <DownloadSvgIcon />
                      </SvgIcon>
                    </Button>
                    <Menu
                      anchorEl={openMenu}
                      open={Boolean(openMenu)}
                      onClose={closeExport}
                    >
                      <MenuItem>
                        <ExportPdf
                          fileName={fileName}
                          clickForDownload={dataExportPdf}
                          dataForDownload={dataForDownloadPdf}
                          isLoading={isLoadingPdf}
                          apply={applyPdf}
                        />
                      </MenuItem>
                      <MenuItem>
                        <ExportExcel
                          fileName={fileName}
                          clickForDownload={dataExportExcel}
                          isLoading={isLoadingExcel}
                          columnsExcel={columnsExcel as object[]}
                          dataForDownload={dataForDownloadExcel}
                          setDataForDownloadExcel={setDataForDownloadExcel}
                        />
                      </MenuItem>
                    </Menu>
                  </Box>
                )}
              </Box>
            </Box>
            <Box display="flex" alignItems="end">
              <ResultSearch
                totalCount={totalCount}
                closeFilter={closeFilter}
                isLoading={isLoading}
              />
            </Box>
          </Box>
        </AccordionDetails>
      </ZionAccordion>
      {
        isLine && (
          <Divider />
        )
      }
    </Box>
  );
};
export default FilterContainer;
