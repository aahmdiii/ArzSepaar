import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React, {FC} from 'react';
import {FeatureContainerMain} from '@merchant/src/app/modules/start/core/style';
import {useTranslation} from 'react-i18next';


export interface IFeatureContainer {
  imgAddress: string,
  question: string,
  answer: string
}

export const FeatureContainer:FC<IFeatureContainer> = ({ imgAddress, question, answer }) => {
  const { t } = useTranslation();
  return (
    <>
      <FeatureContainerMain>
        <Box>
          <img src={imgAddress} alt='HappyFace' style={{borderRadius: '8px'}} width={60} height={60}/>
        </Box>
        <Box display="flex" flexDirection="column">
          <Box>
            <Typography variant="largeBold">
              {t(question)}
            </Typography>
          </Box>
          <Box>
            <Typography variant="smallMedium">
              {t(answer)}
            </Typography>
          </Box>
        </Box>
      </FeatureContainerMain>
    </>
  )
}
