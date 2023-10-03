import {Box, Button, Stack, Typography} from "@mui/material";
import type {RootState} from '@merchant/src/core/store'
import {useSelector, useDispatch} from 'react-redux'
import {decrement, increment} from '@merchant/src/core/store/features/counter/counterSlice'

const Wallet = () => {
    const count = useSelector((state: RootState) => state.counter.value)
    const dispatch = useDispatch()

    return (
        <Box m={10}>
            <Stack direction='row' alignItems='center' spacing={4}>
                <Button
                    onClick={() => dispatch(increment())}
                >
                    Increment
                </Button>
                <Typography variant='xLarge'>{count}</Typography>
                <Button
                    onClick={() => dispatch(decrement())}
                >
                    Decrement
                </Button>
            </Stack>
        </Box>
    )
}

export default Wallet
