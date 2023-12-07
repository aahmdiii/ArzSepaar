import Box from '@mui/material/Box';
import {ZionBaseCard} from '@new-zion/theme-ui';
import QuestionsAccordion from '@merchant/app/modules/faq/core/components/QuestionsAccordion';

const Faq = () => {
  return (
    <Box my={3}>
      <ZionBaseCard title={'Knowledge base'} description={'Here you will be able to find answers to most of your questions. You can check the list of articles or try to search for something you are looking for.'} isLine={false} />
      <QuestionsAccordion />
    </Box>
  )
}
export default Faq
