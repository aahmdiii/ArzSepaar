import {ArzSepaarModal} from '@new-arzsepaar/theme-ui';
import {FC} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import {useTranslation} from 'react-i18next';
import Button from '@mui/material/Button';

type AttentionProps = {
  setIsOpen: (value: boolean) => void;
  isOpen: boolean;
  setCreateModal: (value: boolean) => void;
}
const Attention: FC<AttentionProps> = (
  {
    setIsOpen,
    isOpen,
    setCreateModal,
  }
) => {
  const {t} = useTranslation();
  return (
    <ArzSepaarModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth="380px" maxWidth="380px" title="Attention!">
      <Box>
        <Typography typography="smallMedium" color={(theme) => (theme.palette.primary as ArzSepaarColor)['contrastText']}
          sx={{opacity: '0.6'}}>
          {t('affiliate.referralLink.whenCreatingAReferralLink')}
        </Typography>
      </Box>
      <Box>
        <Button variant="contained" onClick={() => { setCreateModal(true); setIsOpen(false) }}>
          Continue
        </Button>
      </Box>
    </ArzSepaarModal>
  );
};

export default Attention;
