"use client";

import { createContext, useContext, useId, type CSSProperties, type ReactNode } from "react";
import { RiCheckLine } from "@remixicon/react";
import { Checkbox, CheckboxGroup, Radio } from "react-aria-components";
import { RadioGroup } from "@/components/base/radio/radio";
import { cx } from "@/utils/cx";

type Appearance = {
  size?: "small" | "default" | "large";
  bordered?: boolean;
  ghost?: boolean;
  loading?: boolean;
  disabled?: boolean;
  isDisabled?: boolean;
  className?: string;
  style?: CSSProperties;
};

type Content = Appearance & {
  "aria-label"?: string;
  avatar?: ReactNode;
  title?: ReactNode;
  subTitle?: ReactNode;
  description?: ReactNode;
  extra?: ReactNode;
  actions?: ReactNode;
  cover?: ReactNode;
  styles?: { body?: CSSProperties; cover?: CSSProperties };
};

export type CheckCardOption = Content & { id: string; label: string };
type Choice = CheckCardOption | (Content & { value: string }) | string;

export type CheckCardGroupProps = Appearance & {
  label?: ReactNode;
  "aria-label"?: string;
  name?: string;
  options?: readonly Choice[];
  children?: ReactNode;
  gridClassName?: string;
} & (
  { multiple: true; value?: string[]; defaultValue?: string[]; onChange?: (next: string[]) => void } |
  { multiple?: false; value?: string; defaultValue?: string; onChange?: (next: string) => void }
);

type SingleCard = Content & {
  options?: never;
  label?: never;
  multiple?: never;
  value?: string;
  name?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
};

type CardList = CheckCardGroupProps & { options: readonly Choice[] };
export type CheckCardProps = SingleCard | CardList;

const Group = createContext<(Appearance & { multiple: boolean }) | null>(null);

const sizes = {
  small: { padding: "p-3 gap-2", image: "size-7", grid: "grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))]" },
  default: { padding: "p-4 gap-3", image: "size-10", grid: "grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))]" },
  large: { padding: "p-5 gap-4", image: "size-12", grid: "grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))]" },
};

function choice(item: Choice) {
  if (typeof item === "string") return <Card key={item} value={item} title={item} />;
  if ("id" in item) {
    const { id, label, ...rest } = item;
    return <Card key={id} value={id} title={label} {...rest} />;
  }
  return <Card key={item.value} {...item} />;
}

export function CheckCardGroup(props: CheckCardGroupProps) {
  const id = useId();
  const { label, size = "default", name, options, children, bordered, ghost, loading } = props;
  const disabled = props.disabled || props.isDisabled;
  const group = {
    "aria-labelledby": label ? id : undefined,
    "aria-label": props["aria-label"],
    name,
    isDisabled: disabled || loading,
    className: cx("grid min-w-0 gap-3", sizes[size].grid, props.gridClassName),
  };
  const cards = <Group.Provider value={{ multiple: !!props.multiple, disabled, size, bordered, ghost, loading }}>
    {options?.map(choice)}
    {children}
  </Group.Provider>;

  return <div data-slot="check-card" className={cx("grid min-w-0 grid-cols-1 gap-2", props.className)} style={props.style}>
    {label && <span id={id} className="text-body-medium text-text-primary">{label}</span>}
    {props.multiple
      ? <CheckboxGroup {...group} value={props.value} defaultValue={props.defaultValue} onChange={props.onChange}>{cards}</CheckboxGroup>
      : <RadioGroup {...group} value={props.value} defaultValue={props.defaultValue} onChange={props.onChange}>{cards}</RadioGroup>}
  </div>;
}

function Corner({ isSelected }: { isSelected: boolean }) {
  return isSelected ? <span aria-hidden className="absolute end-0 top-0 size-7">
    <span className="absolute inset-0 bg-accent-600 [clip-path:polygon(0_0,100%_0,100%_100%)] rtl:-scale-x-100" />
    <RiCheckLine className="absolute end-0.5 top-0.5 size-3.5 text-white" />
  </span> : null;
}

function Card(props: SingleCard) {
  const group = useContext(Group);
  const id = useId();
  const { value, avatar, title = value, subTitle, description, cover, extra, actions, styles } = props;
  const loading = group?.loading || props.loading;
  const disabled = group?.disabled || props.isDisabled || props.disabled;
  const bordered = props.bordered ?? group?.bordered ?? true;
  const ghost = props.ghost ?? group?.ghost;
  const size = props.size ?? group?.size ?? "default";
  const { padding, image } = sizes[size];
  const control = {
    value,
    isDisabled: !!(disabled || loading),
    "aria-label": props["aria-label"],
    "aria-labelledby": props["aria-label"] ? undefined : id,
    "aria-describedby": !cover && description && !loading ? id + "-desc" : undefined,
    className: cx(
      "absolute inset-0 z-10 cursor-pointer overflow-hidden rounded-[inherit] border outline-none transition-colors",
      bordered ? "border-border-button-default" : "border-transparent",
      "data-[hovered]:border-accent-500 data-[hovered]:bg-accent-500/5 data-[selected]:border-accent-600 data-[selected]:bg-accent-500/10",
      "data-[focus-visible]:ring-2 data-[focus-visible]:ring-border-focus-ring data-[focus-visible]:ring-offset-2 data-[disabled]:cursor-not-allowed",
    ),
    children: Corner,
  };
  // Keep the full-card label and the interactive content as siblings.
  return <div data-slot="check-card-item" aria-busy={loading} style={props.style} className={cx(
    "relative isolate flex min-w-0 flex-col rounded-[var(--fanoquench-ui-card-radius,var(--radius-2lg))] text-text-primary",
    !ghost && "bg-background-primary-default", disabled && "opacity-50", props.className,
  )}>
    {group && !group.multiple ? <Radio {...control} value={value ?? ""} /> : group ? <Checkbox {...control} /> :
      <Checkbox {...control} name={props.name} isSelected={props.checked} defaultSelected={props.defaultChecked} onChange={props.onChange} />}
    {(cover || loading) && <span className="sr-only" id={id}>{title}</span>}
    {loading ? <div aria-hidden className={cx("flex flex-1 items-center motion-safe:animate-pulse", padding)}>
      <span className={cx("shrink-0 rounded-full bg-background-tertiary-default", image)} />
      <div className="grid flex-1 gap-2"><span className="h-3 w-2/3 rounded bg-background-tertiary-default" />
        <span className="h-3 rounded bg-background-secondary-default" /></div>
    </div> : cover ? <div className="flex flex-1 overflow-hidden rounded-[inherit] [&>img]:w-full [&>img]:object-cover" style={styles?.cover}>
      {typeof cover === "string" ? <img alt="" src={cover} /> : cover}
    </div> : <div inert={disabled} className="flex min-w-0 flex-1 flex-col wrap-anywhere [&_a]:relative [&_a]:z-20 [&_button]:relative [&_button]:z-20">
      <div className={cx("flex min-w-0 flex-1 flex-wrap items-start", padding)} style={styles?.body}>
        {avatar && <div className={cx("flex shrink-0 items-center justify-center overflow-hidden rounded-full [&>img]:size-full [&>img]:object-cover", image)}>
          {typeof avatar === "string" ? <img alt="" src={avatar} /> : avatar}
        </div>}
        <div className="min-w-0 flex-[1_1_5rem]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pe-4">
            <div id={id} className={size === "large" ? "text-headline-medium" : "text-body-medium"}>{title}</div>
            {subTitle && <div className="text-caption-1-medium text-text-secondary">{subTitle}</div>}
            {extra && <div className="relative z-20 ms-auto">{extra}</div>}
          </div>
          {description && <div id={id + "-desc"} className="mt-1 text-body-2-regular text-text-secondary">{description}</div>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center justify-evenly gap-2 border-t border-separator-border p-2 [&>*]:relative [&>*]:z-20">{actions}</div>}
    </div>}
  </div>;
}

export function CheckCard(props: CardList): React.ReactElement;
export function CheckCard(props: SingleCard): React.ReactElement;
export function CheckCard(props: CheckCardProps): React.ReactElement;
export function CheckCard(props: CheckCardProps) {
  return props.options ? <CheckCardGroup size="small" {...props} /> : <Card {...props} />;
}

CheckCard.Group = CheckCardGroup;
