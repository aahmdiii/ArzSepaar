import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import {BoxLearQuestion} from '@merchant/src/app/modules/start/core/style';
import Button from '@mui/material/Button';
import React from 'react';
import {useTranslation} from 'react-i18next';


export const LearnSection = () => {
  const { t } = useTranslation();
  return (
    <>
      <ZionBaseCard title="start.learnMore" isImage={false}>
        <Box display="flex" gap={4} flexWrap="wrap">
          <Box sx={{ width: { xl: '40%', xs: '100%'  } }}>
            <iframe
              width="100%"
              height="256"
              src="https://www.youtube.com/embed/LSyJUHNySZo"
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              style={{borderRadius: '8px'}}
              frameBorder={0}
            />
          </Box>
          <Box>
            <BoxLearQuestion>
              <span>
                {t('start.learn.question')}
              </span>
              <span>
                {t('start.learn.question1')}
              </span>
              <span>
                {t('start.learn.question2')}
              </span>
              <span>
                {t('start.learn.question3')}
              </span>
            </BoxLearQuestion>
            <Box>
              <Button variant="outlined" size="small" disabled>
                {t('start.moreQuestion')}
              </Button>
            </Box>
          </Box>
        </Box>
      </ZionBaseCard>
    </>
  )
}
