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
      success: "bg-gradient-to-br from-green-500 to-emerald-600 text-white border border-green-300 shadow-lg",
      muted: "bg-gradient-to-br from-blue-500 to-indigo-600 text-white border border-blue-300 shadow-lg",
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
      success: "border-green-400",
      muted: "border-blue-400",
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
