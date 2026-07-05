import React from 'react';

type Option = { label: string; value: string };

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: string;
  size?: string;
};

export function Button({ className, ...props }: ButtonProps) {
  return <button {...props} className={className} />;
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  leftAddon?: React.ReactNode;
  rightAddon?: React.ReactNode;
  variant?: string;
};

export function Input({ leftAddon, rightAddon, className, ...props }: InputProps) {
  return (
    <div className="relative w-full">
      {leftAddon ? <div className="absolute left-3 top-1/2 -translate-y-1/2">{leftAddon}</div> : null}
      <input {...props} className={className} />
      {rightAddon ? <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightAddon}</div> : null}
    </div>
  );
}

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: string;
};

export function Badge({ className, ...props }: BadgeProps) {
  return <span {...props} className={className} />;
}

type DropdownProps = {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  className?: string;
};

export function Dropdown({ value, onChange, options, className }: DropdownProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export function AnuLogoIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" {...props}>
      <path
        d="M12 52L30 12h4l18 40h-7l-4-10H23l-4 10h-7Zm14-16h12L32 20 26 36Z"
        fill="currentColor"
      />
    </svg>
  );
}
