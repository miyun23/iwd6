import { cva, type VariantProps } from "class-variance-authority";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const metricCardVariants = cva("rounded-lg", {
  variants: {
    variant: {
      default: "bg-card text-card-foreground",
      primary: "bg-primary text-primary-foreground",
      secondary: "bg-secondary text-secondary-foreground",
      destructive: "bg-destructive text-destructive-foreground",
      success: "bg-green-50 text-green-800 border border-green-200",
      muted: "bg-cyan-50 text-cyan-800 border border-cyan-200",
    },
    hasIndicator: {
      true: "border-l-4",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const metricCardIndicatorVariants = cva("", {
  variants: {
    variant: {
      default: "border-border",
      primary: "border-primary-foreground/50",
      secondary: "border-secondary-foreground/50",
      destructive: "border-destructive-foreground/50",
      success: "border-green-500",
      muted: "border-cyan-500",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

interface MetricCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof metricCardVariants> {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  footer?: React.ReactNode;
}

const MetricCard = ({
  className,
  variant,
  hasIndicator,
  title,
  value,
  icon,
  footer,
  ...props
}: MetricCardProps) => {
  return (
    <Card
      className={cn(
        metricCardVariants({ variant, hasIndicator }),
        metricCardIndicatorVariants({ variant }),
        className
      )}
      {...props}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {footer}
      </CardContent>
    </Card>
  );
};

export default MetricCard;
