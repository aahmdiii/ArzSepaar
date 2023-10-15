import React from 'react';
import Box from '@mui/material/Box';
import {ZionBaseCard} from '@new-zion/theme-ui';
import {featureCardItemsText} from '@merchant/src/core/constant/Start';
import {FeatureContainer} from '@merchant/src/app/modules/start/core/components/FeatureContainer';
import {BoxLearQuestion, FeatureBoxContainer} from '@merchant/src/app/modules/start/core/style';
import {useTranslation} from 'react-i18next';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import {WelcomeSection} from '@merchant/src/app/modules/start/core/components/WelcomeSection';
import {ContactSection} from '@merchant/src/app/modules/start/core/components/ContactSection';
import {LearnSection} from '@merchant/src/app/modules/start/core/components/LearnSection';
import {ApiDocSections} from '@merchant/src/app/modules/start/core/components/ApiDocSections';

export const FeatureCard = () => {
  return (
    <>
      {featureCardItemsText.map((item) => (
        <Box sx={{width: {lg: '50%', md: '100%'}}}>
          <FeatureContainer imgAddress={item.img} answer={item.answer} question={item.question}/>
        </Box>
      ))}
    </>
  )
}

const Start = () => {
  const {t} = useTranslation();
  return (
    <Box display="flex" flexDirection="column" gap={4} mb={8}>
      <WelcomeSection />
      <FeatureBoxContainer>
        <FeatureCard/>
      </FeatureBoxContainer>
      <ContactSection />
      <LearnSection />
      <ApiDocSections />
    </Box>
  );
};

export default Start;
