import { useNavigate } from "@tanstack/react-router";

import { Button, Flex, Typography } from "~/shared/ui";

import styles from "./NotFoundComponent.module.css";

export const NotFoundComponent = () => {
  const navigate = useNavigate();

  return (
    <Flex
      as="main"
      direction="column"
      align="center"
      justify="center"
      rowGap={16}
      className={styles.root}
    >
      <Typography variant="accent_1" align="center" className={styles.code}>
        404
      </Typography>
      <Typography variant="h_2" align="center">
        Not Found Page
      </Typography>
      <Button onClick={() => navigate({ to: "/home" })}>На главную</Button>
    </Flex>
  );
};
