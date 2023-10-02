import {Components, createTheme} from "@mui/material";
import breakpoints from "./variable/breakpoints";
import colors from "./variable/colors";
import components from "./variable/components";
import typography from "./variable/typography";

const customTheme = createTheme()


const theme = createTheme({
        palette: colors,
        breakpoints,
        typography,
        components: {...components(customTheme)} as Components
    }
)

export default theme
