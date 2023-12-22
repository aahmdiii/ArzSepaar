import {ZionModal} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import FilledInput from '@mui/material/FilledInput';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import React, {FC} from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import {IPosEdit} from '@merchant/app/modules/invoice/core/model';
import {useTranslation} from 'react-i18next';

const EditModalPos:FC<IPosEdit> = ({ setOpen, openEditModal, addPos, slug, setSlug, isLoading }) => {
  const {t} = useTranslation();
  return(
    <ZionModal setIsOpen={setOpen} isOpen={openEditModal} minWidth="50%" >
      <Box display="flex" flexDirection="column">
        <Box lineHeight={1} display="flex" flexDirection="column" gap={1}>
          <Typography variant="xLarge">
            {t('posPage.editPOS')}
          </Typography>
          <Typography variant="medium">
            {t('posPage.ThisLinkAllowsYou')}
          </Typography>
        </Box>
        <Box display="flex" flexDirection="column" mt={2}>
          <Box mt={2}>
            <FormControl fullWidth variant="filled">
              <InputLabel>{t('affiliate.referralLink.referralLink')}</InputLabel>
              <FilledInput
                onChange={(event) => setSlug(event.target.value)}
                value={slug}
                startAdornment={
                  (
                    <InputAdornment position="start">
                      {import.meta.env.VITE_CHECKOUT}
                      pos/
                    </InputAdornment>
                  )
                }
              />
            </FormControl>
          </Box>
          <Box display="flex" gap={2} mt={2}>
            <Button variant="contained" onClick={() => addPos(slug)} disabled={isLoading}>
              {isLoading ? (
                <CircularProgress size={20} color="secondary" />
              ) : (
                <Typography>
                  {t('posPage.saveLink')}
                </Typography>
              )
              }
            </Button>
            <Button variant="text" color="error" onClick={() => setOpen(false)}>
              {t('global.cancel')}
            </Button>
          </Box>
        </Box>
      </Box>
    </ZionModal>
  )
}

export default EditModalPos;
