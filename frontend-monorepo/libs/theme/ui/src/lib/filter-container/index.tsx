import React, { useState, FC } from 'react';
import { useTranslation } from 'react-i18next';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
// import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { ResultSearch } from '@new-zion/theme-ui';
import { IFilterContainer } from './model';
import ZionModal from '../modal';

const FilterContainer: FC<IFilterContainer> = ({
  children,
  apply,
  // fileName,
  // dataExportExcel,
  // dataExportPdf,
  closeFilter,
  totalCount,
  // isLoadingExcel,
  // dataForDownload,
  // dataForDownloadPdf,
  // isLoadingPdf,
  applyLoading,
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
    <div>
      <Accordion
        sx={{
          boxShadow: '0 0 0',
          borderWidth: '0 0 1px 0',
          borderColor: '#e5e7eb',
          borderStyle: 'solid',
          color: '#65b567',
          padding: '0 5px',
        }}
      >
        <AccordionSummary aria-controls="panel1a-content" id="panel1a-header">
          <Typography variant="smallMediumSemiBold">
            {t('global.openFilter')}
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          {children}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              width: '100%',
              alignItems: 'center',
            }}
          >
            <div>
              <Box style={{ display: 'flex' }} gap={1}>
                <Button
                  variant="outlined"
                  onClick={apply}
                  id="apply"
                  disabled={applyLoading}
                >
                  {applyLoading ? (
                    <CircularProgress color="inherit" size={25} />
                  ) : (
                    <Typography variant="smallMedium">
                      {t('global.apply')}
                    </Typography>
                  )}
                </Button>
                <Button
                  variant="text"
                  onClick={openExport}
                  style={{ border: 'none' }}
                >
                  {t('global.export')}
                </Button>
                <Menu
                  anchorEl={openMenu}
                  open={Boolean(openMenu)}
                  onClose={closeExport}
                >
                  {/* <MenuItem>*/}
                  {/*  <ExportExcel*/}
                  {/*    fileName={fileName}*/}
                  {/*    clickForDownload={() => dataExportExcel}*/}
                  {/*    dataForDownload={dataForDownload}*/}
                  {/*    loadingDownload={isLoadingExcel}*/}
                  {/*    apply={apply}*/}
                  {/*  />*/}
                  {/* </MenuItem>*/}
                  {/* <MenuItem>*/}
                  {/*  <ExportPdf*/}
                  {/*    fileName={fileName}*/}
                  {/*    clickForDownload={() => dataExportPdf}*/}
                  {/*    dataForDownload={dataForDownloadPdf}*/}
                  {/*    loadingDownload={isLoadingPdf}*/}
                  {/*    apply={apply}*/}
                  {/*  />*/}
                  {/* </MenuItem>*/}
                </Menu>
              </Box>
            </div>
            <Box>
              <ResultSearch totalCount={totalCount} closeFilter={closeFilter} />
            </Box>
          </Box>
        </AccordionDetails>
      </Accordion>
    </div>
  );
};
FilterContainer.displayName = 'FilterContainer';
export default FilterContainer;
