import {
  toast as baseToast,
  ToastContainer as BaseToastContainer,
  cssTransition,
  type CloseButtonProps,
  type ToastContainerProps,
  type ToastOptions,
} from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { IconButton } from "../IconButton";
import { CloseIcon } from "../icons/Close";
import { Typography } from "../Typography";
import styles from "./ToastContainer.module.css";

const defaultOptions: ToastOptions = {
  autoClose: 4000,
  hideProgressBar: true,
  icon: false,
};

const ToastTransition = cssTransition({
  enter: styles.enter,
  exit: styles.exit,
  collapseDuration: 160,
});

function showToast(type: "success" | "error", message: string, options?: ToastOptions) {
  return baseToast[type](
    () => (
      <Typography as="span" variant="h_5" className={styles.message}>
        {message}
      </Typography>
    ),
    { ...defaultOptions, ...options },
  );
}

export const toast = {
  success: (message: string, options?: ToastOptions) => showToast("success", message, options),
  error: (message: string, options?: ToastOptions) => showToast("error", message, options),
};

function ToastCloseButton({ closeToast }: CloseButtonProps) {
  return (
    <IconButton
      size="s"
      variant="empty"
      aria-label="Закрыть уведомление"
      className={styles.closeButton}
      onPointerDown={(event) => event.preventDefault()}
      onClick={(event) => {
        event.stopPropagation();
        closeToast(true);
      }}
    >
      <CloseIcon size={16} aria-hidden="true" />
    </IconButton>
  );
}

export const ToastContainer = (props: ToastContainerProps) => {
  return (
    <div className={styles.layer}>
      <BaseToastContainer
        className={styles.container}
        toastClassName={styles.toast}
        closeButton={ToastCloseButton}
        transition={ToastTransition}
        limit={3}
        position="top-center"
        {...props}
      />
    </div>
  );
};
