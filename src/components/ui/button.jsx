import { forwardRef } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full border font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        garden:
          "border-garden-line bg-garden-paper/90 text-garden-sage shadow-[0_4px_14px_rgba(58,68,55,0.1)] hover:border-garden-sage/60 hover:bg-[#e7ede2] hover:text-[#4f654f] focus-visible:outline-garden-clay",
        outline:
          "border-garden-line bg-transparent text-garden-sage hover:bg-garden-paper",
        ghost:
          "border-transparent bg-transparent text-garden-sage hover:bg-garden-sage/10",
      },
      size: {
        sm: "min-h-9 px-3 py-2 text-[11px]",
        default: "min-h-10 px-4 py-2 text-sm",
      },
    },
    defaultVariants: {
      variant: "garden",
      size: "default",
    },
  },
);

const Button = forwardRef(function Button(
  { asChild = false, className, size, variant, ...props },
  ref,
) {
  const Component = asChild ? Slot : "button";

  return (
    <Component
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
});

export { Button, buttonVariants };
