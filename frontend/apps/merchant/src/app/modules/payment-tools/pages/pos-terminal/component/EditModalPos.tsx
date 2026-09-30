import {ArzSepaarModal} from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import FilledInput from '@mui/material/FilledInput';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import React, {FC} from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import {IPosEdit} from '@merchant/app/modules/payment-tools/core/model';
import {useTranslation} from 'react-i18next';

const EditModalPos:FC<IPosEdit> = ({ setOpen, openEditModal, addPos, slug, setSlug, isLoading }) => {
  const {t} = useTranslation();
  return(
    <ArzSepaarModal description={t('posPage.ThisLinkAllowsYou')} title={t('posPage.editPOS')} setIsOpen={setOpen} isOpen={openEditModal} minWidth="50%" >
      <Box display="flex" flexDirection="column">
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
                      {import.meta.env.VITE_CHECKOUT.substr(0, 20) +
                        '...' +
                        'pos/'}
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
    </ArzSepaarModal>
  )
}

export default EditModalPos;
