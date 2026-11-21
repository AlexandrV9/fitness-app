import { useId, useRef, useState } from "react";

import { parameterLabel } from "~/features/fitness/parameters";
import { Flex, TextInput, Typography } from "~/shared/ui";
import { MinusButton, PlusButton } from "~/shared/ui/сontrols";

import styles from "./WorkoutSetField.module.css";

import type { MouseEvent, PointerEvent } from "react";
import type { ParameterField } from "~/shared/api/fitnessTypes";

type Props = {
  field: ParameterField;
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (value: string) => void;
};

function normalizeStep(value: number, amount: number) {
  const precision = amount < 1 ? 1 : 0;
  return Number((Math.round(value / amount) * amount).toFixed(precision));
}

export function WorkoutSetField({ field, value, error, disabled, onChange }: Props) {
  const id = useId();
  const [rejected, setRejected] = useState(false);
  const valueRef = useRef(value);
  valueRef.current = value;
  const label = parameterLabel(field);
  const min = field.min ?? 0;
  const max = field.max ?? 999;

  function step(direction: number, amount: number) {
    const raw = valueRef.current;
    const current = raw === "" ? 0 : Number(raw);
    const base = Number.isFinite(current) ? current : 0;
    const next = normalizeStep(Math.min(max, Math.max(min, base + direction * amount)), amount);
    const asString = String(next);
    valueRef.current = asString;
    setRejected(false);
    onChange(asString);
  }

  function handlePointerStep(
    event: PointerEvent<HTMLButtonElement | HTMLAnchorElement>,
    direction: number,
    amount: number,
    isDisabled: boolean,
  ) {
    if (isDisabled || event.button !== 0) return;
    event.preventDefault();
    step(direction, amount);
  }

  function handleKeyboardStep(
    event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>,
    direction: number,
    amount: number,
    isDisabled: boolean,
  ) {
    // Mouse/touch already handled in pointerdown; detail === 0 for keyboard activation.
    if (isDisabled || event.detail !== 0) return;
    step(direction, amount);
  }

  function renderNumeric(amount: number, inputMode: "numeric" | "decimal") {
    const raw = valueRef.current;
    const numeric = raw === "" ? 0 : Number(raw);
    const minusDisabled = disabled || raw === "" || numeric <= min;
    const plusDisabled = disabled || (raw !== "" && numeric >= max);

    return (
      <div className={styles.field}>
        <Typography
          as="label"
          htmlFor={id}
          variant="h_5"
          className={styles.label}
          hasTextOverflow
          title={label}
        >
          {label}
        </Typography>
        <Flex columnGap={12} className={styles.controls}>
          <TextInput
            id={id}
            type="number"
            size="l"
            value={value}
            className={styles.inputWrapper}
            error={Boolean(error) || rejected}
            disabled={disabled}
            placeholder="—"
            autoComplete="off"
            min={min}
            max={max}
            step={amount}
            inputMode={inputMode}
            onChange={(event) => {
              const input = event.target;
              if (
                input.validity.badInput ||
                (input.value !== "" && Number(input.value) > max)
              ) {
                input.value = valueRef.current;
                setRejected(true);
                return;
              }
              setRejected(false);
              valueRef.current = input.value;
              onChange(input.value);
            }}
            onBlur={() => setRejected(false)}
          />
          <Flex align="center" columnGap={12}>
            <MinusButton
              className={styles.stepButton}
              size="l"
              disabled={minusDisabled}
              onPointerDown={(event) => handlePointerStep(event, -1, amount, minusDisabled)}
              onClick={(event) => handleKeyboardStep(event, -1, amount, minusDisabled)}
            />
            <PlusButton
              className={styles.stepButton}
              size="l"
              disabled={plusDisabled}
              onPointerDown={(event) => handlePointerStep(event, 1, amount, plusDisabled)}
              onClick={(event) => handleKeyboardStep(event, 1, amount, plusDisabled)}
            />
          </Flex>
        </Flex>
      </div>
    );
  }

  if (field.type === "boolean" || field.type === "string" || field.type === "text") {
    return null;
  }

  if (field.type === "integer") {
    return renderNumeric(1, "numeric");
  }

  if (field.type === "number") {
    return renderNumeric(0.5, "decimal");
  }

  return null;
}
