import { type UseDialogReturn, Dialog as BaseDialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";

import { CloseCircleIcon } from "~/shared/ui/icons";

import { IconButton } from "../IconButton";
import styles from "./EditTemplateDialog.module.css";

export type EditTemplateDialogProps = {
  dialog: UseDialogReturn;
  title?: string;
  desription?: string;
  withCloseButton?: boolean;
};

export const Dialog = ({
  dialog,
  title,
  desription,
  withCloseButton = true,
}: EditTemplateDialogProps) => {
  return (
    <BaseDialog.RootProvider value={dialog}>
      <Portal>
        <BaseDialog.Backdrop className={styles.backdrop} />
        <BaseDialog.Positioner className={styles.positioner}>
          <BaseDialog.Content className={styles.content}>
            {withCloseButton && (
              <BaseDialog.CloseTrigger className={styles.closeTrigger} asChild>
                <IconButton>
                  <CloseCircleIcon />
                </IconButton>
              </BaseDialog.CloseTrigger>
            )}
            {title && <BaseDialog.Title className={styles.title}>{title}</BaseDialog.Title>}
            {desription && (
              <BaseDialog.Description className={styles.description}>
                {desription}
              </BaseDialog.Description>
            )}
          </BaseDialog.Content>
        </BaseDialog.Positioner>
      </Portal>
    </BaseDialog.RootProvider>
  );
};
