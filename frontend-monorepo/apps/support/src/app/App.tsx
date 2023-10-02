import {Outlet} from "react-router-dom";

import {Container} from "@mui/material";

function App() {
    return (
        <>
            <Container>
                <Outlet/>
            </Container>
        </>
    );
}

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
export default App;
