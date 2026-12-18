import React from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'pill' | 'energy' | 'vibrant' | 'holo';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className = '', variant = 'primary', size = 'md', isLoading, leftIcon, rightIcon, children, disabled, ...props }, ref) => {

        const baseStyles = "inline-flex items-center justify-center font-semibold transition-all duration-300 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed";

        // Accentul vine din variabilele temei (lime pe tema închisă, verde închis pe cea deschisă),
        // iar textul de pe el din --on-accent. Fără gradient, fără umbră de glow.
        // Butonul e un <button> simplu: efectul magnetic, scalarea la hover și unda de la click au fost scoase.
        const variants = {
            primary: "bg-[var(--accent-primary)] text-[var(--on-accent)] hover:bg-[var(--accent-secondary)] rounded-full font-bold tracking-[0.05em] uppercase text-xs transition-colors duration-300",
            secondary: "bg-white/50 backdrop-blur-md text-[var(--text-primary)] hover:bg-white shadow-premium border border-white/20 rounded-full font-bold tracking-wide transition-all duration-500",
            outline: "bg-transparent border border-white/20 text-white hover:bg-white hover:text-black rounded-full font-bold tracking-wide transition-all duration-500",
            ghost: "bg-transparent text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)] rounded-full font-medium transition-colors duration-300",
            pill: "bg-[var(--accent-primary)] text-[var(--on-accent)] rounded-full hover:bg-[var(--accent-secondary)] font-bold transition-colors duration-300",
            energy: "bg-[#FF5C00] text-white hover:bg-[#FF7A00] shadow-[0_10px_30px_rgba(255,92,0,0.2)] hover:shadow-[0_20px_40px_rgba(255,92,0,0.3)] rounded-full font-black uppercase tracking-widest transition-all duration-500",
            vibrant: "bg-gradient-to-r from-violet-600 via-fuchsia-500 to-orange-500 text-white font-bold hover:brightness-110 shadow-premium rounded-full border border-white/20 transition-all duration-300",
            holo: "bg-white/5 backdrop-blur-xl shadow-glass border border-white/10 text-white font-bold hover:bg-white/10 hover:border-white/20 rounded-full transition-all duration-500",
        };

        const sizes = {
            sm: "px-3 py-1.5 text-sm",
            md: "px-6 py-3 text-base",
            lg: "px-8 py-4 text-lg",
            icon: "p-3",
        };

        return (
            <button
                ref={ref}
                className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className} relative overflow-hidden`}
                disabled={disabled || isLoading}
                {...props}
            >
                {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin relative z-10" />}
                {!isLoading && leftIcon && <span className="mr-2 relative z-10">{leftIcon}</span>}
                <span className="relative z-10">{children}</span>
                {!isLoading && rightIcon && <span className="ml-2 relative z-10">{rightIcon}</span>}
            </button>
        );
    }
);

Button.displayName = "Button";
