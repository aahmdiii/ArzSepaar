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
import {IPosCreate, IPosEdit} from '@merchant/app/modules/invoice/core/model';

const EditModalPos:FC<IPosEdit> = ({ setOpen, openEditModal, addPos, slug, setSlug, isLoading }) => {
  return(
    <ZionModal setIsOpen={setOpen} isOpen={openEditModal} minWidth="50%" >
      <Box display="flex" flexDirection="column">
        <Box lineHeight={1} display="flex" flexDirection="column" gap={1}>
          <Typography variant="xLarge">
            Edit POS terminal link
          </Typography>
          <Typography variant="medium">
            This link allows you to receive your payments in cryptocurrencies offline.
          </Typography>
        </Box>
        <Box display="flex" flexDirection="column" mt={2}>
          <Box mt={2}>
            <FormControl fullWidth variant="filled">
              <InputLabel>Referral link</InputLabel>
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
                  Save Link
                </Typography>
              )
              }
            </Button>
            <Button variant="text" color="error" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </Box>
        </Box>
      </Box>
    </ZionModal>
  )
}

export default EditModalPos;
