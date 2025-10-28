import { cn } from '@/lib/utils';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import React from 'react';

const buttonVariants = cva(
	'inline-flex items-center justify-center rounded-full text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
	{
		variants: {
			variant: {
				default: 'bg-blue-600 text-white hover:bg-blue-600/90 shadow-lg shadow-blue-500/30',
				destructive:
          'bg-red-500 text-white hover:bg-red-500/90 shadow-lg shadow-red-500/30',
				outline:
          'border border-slate-300 bg-transparent hover:bg-slate-100',
				secondary:
          'bg-slate-100 text-slate-900 hover:bg-slate-100/80',
				ghost: 'hover:bg-slate-100 rounded-lg',
				link: 'text-blue-600 underline-offset-4 hover:underline',
			},
			size: {
				default: 'h-10 px-6 py-2',
				sm: 'h-9 px-4',
				lg: 'h-12 px-8 text-base',
				icon: 'h-10 w-10',
			},
		},
		defaultVariants: {
			variant: 'default',
			size: 'default',
		},
	},
);

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	const Comp = asChild ? Slot : 'button';
	return (
		<Comp
			className={cn(buttonVariants({ variant, size, className }))}
			ref={ref}
			{...props}
		/>
	);
});
Button.displayName = 'Button';

export { Button, buttonVariants };