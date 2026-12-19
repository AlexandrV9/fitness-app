import { Dialog, type UseDialogReturn } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";

import { CloseCircleIcon } from "~/shared/ui/icons";

import styles from "./EditTemplateDialog.module.css";

export type EditTemplateDialogProps = {
  dialog: UseDialogReturn;
};

export const EditTemplateDialog = ({ dialog }: EditTemplateDialogProps) => {
  return (
    <Dialog.RootProvider value={dialog}>
      <Portal>
        <Dialog.Backdrop className={styles.Backdrop} />
        <Dialog.Positioner className={styles.Positioner}>
          <Dialog.Content className={styles.Content}>
            <Dialog.CloseTrigger className={styles.CloseTrigger}>
              <CloseCircleIcon />
            </Dialog.CloseTrigger>
            <Dialog.Title className={styles.Title}>
              Редактирование шаблона
            </Dialog.Title>
            <Dialog.Description className={styles.Description}>
              Sign in to your account to continue.
            </Dialog.Description>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.RootProvider>
  );
};
