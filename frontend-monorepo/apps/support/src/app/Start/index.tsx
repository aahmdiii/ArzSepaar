import {Box, Button, Checkbox, Typography} from "@mui/material";

const Index = () => {
    return (
        <Box>
            <Typography variant='darkText' color={theme => theme.palette.tertiary["300"]}> Welcome To Start
                Page</Typography>
            <Button variant='contained'>start</Button>
            <Checkbox/>
        </Box>
    )
}

export default Index