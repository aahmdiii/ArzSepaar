import Box from '@mui/material/Box';
import {ArzSepaarBaseCard} from '@new-arzsepaar/theme-ui';
import QuestionsAccordion from '@merchant/app/modules/faq/core/components/QuestionsAccordion';
import {useTranslation} from 'react-i18next';

const Faq = () => {
  const {t} = useTranslation();
  return (
    <Box my={3}>
      <ArzSepaarBaseCard title={t('help.title')} description={t('help.description')} isLine={false} />
      <QuestionsAccordion />
    </Box>
  )
}
export default Faq
