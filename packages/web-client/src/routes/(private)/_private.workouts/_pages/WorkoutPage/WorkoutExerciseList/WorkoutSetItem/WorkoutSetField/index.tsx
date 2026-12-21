import { useId, useRef, useState, type ChangeEvent } from "react";

import { parameterLabel } from "~/features/fitness/parameters";
import { useLongPress } from "~/shared/hooks";
import { Flex, TextInput, Typography } from "~/shared/ui";
import { MinusButton, PlusButton } from "~/shared/ui/сontrols";

import styles from "./WorkoutSetField.module.css";

import type { ParameterField } from "~/shared/api/fitnessTypes";

type WorkoutSetFieldProps = {
  field: ParameterField;
  value: string;
  error?: string;
  readOnly: boolean;
  onChange: (value: string) => void;
};

function normalizeStep(value: number, amount: number) {
  const precision = amount < 1 ? 1 : 0;
  return Number((Math.round(value / amount) * amount).toFixed(precision));
}

export function WorkoutSetField({ field, value, error, readOnly, onChange }: WorkoutSetFieldProps) {
  const fieldId = useId();

  const [rejected, setRejected] = useState(false);

  const valueRef = useRef(value);
  valueRef.current = value;

  const isInteger = field.type === "integer";
  const isNumber = field.type === "number";
  const amount = isInteger ? 1 : 0.5;
  const inputMode = isInteger ? "numeric" : "decimal";

  const label = parameterLabel(field);
  const min = field.min ?? 0;
  const max = field.max ?? 999;

  const numeric = value === "" ? 0 : Number(value);
  const minusDisabled = readOnly || value === "" || numeric <= min;
  const plusDisabled = readOnly || (value !== "" && numeric >= max);

  function step(direction: number) {
    const raw = valueRef.current;
    const current = raw === "" ? 0 : Number(raw);
    const base = Number.isFinite(current) ? current : 0;
    const next = normalizeStep(Math.min(max, Math.max(min, base + direction * amount)), amount);
    const asString = String(next);
    valueRef.current = asString;
    setRejected(false);
    onChange(asString);
  }

  const minusButtonProps = useLongPress({
    onPress: () => step(-1),
    disabled: minusDisabled,
  });

  const plusButtonProps = useLongPress({
    onPress: () => step(1),
    disabled: plusDisabled,
  });

  const handleChangeInput = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    if (input.validity.badInput || (input.value !== "" && Number(input.value) > max)) {
      input.value = valueRef.current;
      setRejected(true);
      return;
    }
    setRejected(false);
    valueRef.current = input.value;
    onChange(input.value);
  };

  const handleBlurInput = () => setRejected(false);

  if (!isInteger && !isNumber) {
    return null;
  }

  return (
    <div className={styles.field}>
      <Typography
        as="label"
        htmlFor={fieldId}
        variant="h_5"
        className={styles.label}
        hasTextOverflow
        title={label}
      >
        {label}
      </Typography>
      <Flex columnGap={12} className={styles.controls}>
        <TextInput
          id={fieldId}
          type="number"
          size="l"
          value={value}
          className={styles.inputWrapper}
          error={Boolean(error) || rejected}
          readOnly={readOnly}
          placeholder="—"
          autoComplete="off"
          min={min}
          max={max}
          step={amount}
          inputMode={inputMode}
          onChange={handleChangeInput}
          onBlur={handleBlurInput}
        />
        <Flex align="center" columnGap={12}>
          <MinusButton
            className={styles.stepButton}
            disabled={minusDisabled}
            {...minusButtonProps}
          />
          <PlusButton className={styles.stepButton} disabled={plusDisabled} {...plusButtonProps} />
        </Flex>
      </Flex>
    </div>
  );
}
