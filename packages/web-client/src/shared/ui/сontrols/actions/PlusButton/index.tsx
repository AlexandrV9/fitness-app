import { IconButton, type IconButtonProps } from "../../../IconButton";
import { PlusIcon } from "../../../icons";

export type PlusButtonProps = Omit<IconButtonProps, "children">;

export const PlusButton = ({
  variant = "outline",
  size = "l",
  type = "button",
  ...props
}: PlusButtonProps) => {
  return (
    <IconButton variant={variant} size={size} type={type} {...props}>
      <PlusIcon />
    </IconButton>
  );
};
