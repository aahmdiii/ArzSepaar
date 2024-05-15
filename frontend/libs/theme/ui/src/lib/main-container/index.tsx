import React, { FC } from 'react';
import { MainContainerProp } from './model';
import StyledContainer from './styled';

const MainContainer: FC<MainContainerProp> = ({ children }) => {
  return <StyledContainer>{children}</StyledContainer>;
};

export default MainContainer;
