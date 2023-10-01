import {Components, createTheme} from "@mui/material";
import breakpoints from "@/core/theme/variable/breakpoints.ts";
import colors from "@/core/theme/variable/colors.ts";
import components from "@/core/theme/variable/components.ts";
import typography from "@/core/theme/variable/typography.ts";

const customTheme = createTheme()


const theme = createTheme({
        palette: colors,
        breakpoints,
        typography,
        components: {...components(customTheme)} as Components
    }
)

export default theme