import {styled} from '@mui/material/styles';
import Box from '@mui/material/Box';

export const FeatureBoxContainer = styled(Box)(({theme}) => ({
  display: 'flex',
  gap: 10,
  [theme.breakpoints.down('lg')]: {
    flexDirection: 'column',
  }
}))

export const FeatureContainerMain = styled(Box)(({theme}) => ({
  display: 'flex',
  gap: 25,
  padding: '15px',
  backgroundColor: theme.palette.info.main,
  borderRadius: '8px',
  border: '1px solid',
  borderColor: (theme.palette.secondary as any)['600'],
  height: '100%',
  [theme.breakpoints.down('lg')]: {
    width: '100%'
  }
}))


export const IconSocialBox = styled(Box)(({theme}) => ({
  backgroundColor: 'white',
  border: '1px solid',
  borderColor: (theme.palette.secondary as any)['600'],
  borderRadius: '8px',
  padding: '5px',
}))

export const BoxLearQuestion = styled(Box)(({theme}) => ({
  textDecorationStyle: 'dashed',
  textDecorationLine: 'underline',
  textUnderlineOffset: '1px',
  display: 'flex',
  flexDirection: 'column',
  flexWrap: 'wrap',
  lineHeight: '35px',
  marginTop: '10px',
  gap: 20,
  '& span': {
    fontSize: '14px',
    fontWeight: 500,
  }
}))

export const SocialSvgIcon = styled(Box)(({theme}) => ({
  width: '20px',
  height: '20px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
}))


