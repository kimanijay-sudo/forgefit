import { Pressable, Text, View, type PressableProps, type ViewProps } from "react-native";

export function Card({ className = "", ...props }: ViewProps & { className?: string }) {
  return (
    <View
      className={`rounded-2xl border border-border bg-surface p-4 ${className}`}
      {...props}
    />
  );
}

export function ScreenTitle({ children }: { children: React.ReactNode }) {
  return <Text className="text-3xl font-bold text-foreground">{children}</Text>;
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <Text className="text-xs font-semibold uppercase tracking-wider text-muted">
      {children}
    </Text>
  );
}

export function Muted({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <Text className={`text-muted ${className}`}>{children}</Text>;
}

type ButtonProps = PressableProps & {
  title: string;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
};

export function Button({
  title,
  variant = "primary",
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const base = "rounded-xl px-4 py-3 active:opacity-80";
  const look =
    variant === "primary"
      ? "bg-accent"
      : variant === "danger"
        ? "border border-red-500/40 bg-red-500/10"
        : "border border-border bg-surface";
  const label =
    variant === "primary"
      ? "text-white"
      : variant === "danger"
        ? "text-red-500"
        : "text-foreground";

  return (
    <Pressable
      className={`${base} ${look} ${disabled ? "opacity-50" : ""} ${className}`}
      disabled={disabled}
      {...props}
    >
      <Text className={`text-center font-semibold ${label}`}>{title}</Text>
    </Pressable>
  );
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Card className="flex-1">
      <Text className="text-2xl font-bold text-foreground">{value}</Text>
      <Text className="text-muted">{label}</Text>
    </Card>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <Card className="items-center gap-1 py-8">
      <Text className="text-base font-semibold text-foreground">{title}</Text>
      <Text className="text-center text-muted">{body}</Text>
    </Card>
  );
}
