import {toast} from 'react-toastify';
import SuccessIcon from '@new-zion/assets/svg/check-icon.svg';
import ErrorIcon from '@new-zion/assets/svg/uncheck-mark.svg';
export const toastShowMessage = (message: string, isStatus: boolean) => {
  if (isStatus) {
    toast.success(message, {
      icon: SuccessIcon
    })
  } else {
    toast.error(message, {
      icon: ErrorIcon
    })
  }
}
