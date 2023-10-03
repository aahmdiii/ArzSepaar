import {ThemeProvider} from "@mui/material";
import {FC} from "react";
import theme from "../theme";

const MuiTheme:FC<any> = ({children}) => {
  return (
    <ThemeProvider theme={theme} >
      {children}
    </ThemeProvider>
  )
}

export default MuiTheme
