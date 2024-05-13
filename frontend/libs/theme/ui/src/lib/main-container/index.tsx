import React, { FC } from 'react';
import { MainContainerProp } from './model';
import StyledContainer from './styled';
import StyledBorder from './StyledBorder';

const MainContainer: FC<MainContainerProp> = ({ children, withoutBorderBottom= false }) => {
  return (
    <>
      {withoutBorderBottom ? <StyledBorder>{children}</StyledBorder> : <StyledContainer>{children}</StyledContainer>}
    </>
  );
};

export default MainContainer;
