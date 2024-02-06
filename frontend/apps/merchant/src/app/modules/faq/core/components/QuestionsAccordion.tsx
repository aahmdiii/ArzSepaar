import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import { accordionQuestions } from '@merchant/app/modules/faq/core/const';
import { AccordionFaq } from '@merchant/app/modules/faq/core/styled';
import { useTranslation } from 'react-i18next';

const QuestionsAccordion = () => {
  const { t } = useTranslation();
  return (
    <Box mt={3}>
      {accordionQuestions.map((item) => (
        <AccordionFaq>
          <AccordionSummary>
            <Box px={2}>
              <Typography variant={'smallMediumSemiBold'}>
                {t(item.question)}
              </Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Box px={2}>
              <Typography whiteSpace={'pre-line'} variant={'smallMediumSemiBold'}>
                {t(item.answer)}
              </Typography>
            </Box>
          </AccordionDetails>
        </AccordionFaq>
      ))}
    </Box>
  )
}

export default QuestionsAccordion;
