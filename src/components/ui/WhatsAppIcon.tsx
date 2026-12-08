'use client';

import { cn } from '@/lib/utils';

interface WhatsAppIconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
  /** Use WhatsApp brand green (#25D366) instead of currentColor */
  brandColor?: boolean;
}

/**
 * WhatsApp brand SVG icon component
 * Uses official WhatsApp brand icon: rounded square with chat bubble and phone receiver
 * By default uses currentColor (inherits parent text color)
 * With brandColor=true, uses WhatsApp green (#25D366) for brand consistency
 */
export function WhatsAppIcon({ className, brandColor = false, ...props }: WhatsAppIconProps) {
  const iconColor = brandColor ? '#25D366' : 'currentColor';
  const iconBgColor = brandColor ? '#25D366' : 'currentColor';

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cn('h-5 w-5', className)}
      aria-hidden="true"
      {...props}
    >
      {/* Background - WhatsApp green when brandColor, otherwise inherits parent color */}
      <rect width="24" height="24" rx="4" fill={iconBgColor} />
      {/* White chat bubble with phone receiver */}
      <path
        fill="white"
        d="M17.5 19.5a3.5 3.5 0 0 1-3.5-3.5V6.5a3.5 3.5 0 0 1 7 0v9.5a3.5 3.5 0 0 1-3.5 3.5z"
      />
      <path
        fill={iconColor}
        d="M17.5 10.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z"
      />
      <path
        fill={iconColor}
        d="M12.5 17.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z"
      />
      <path
        fill="white"
        d="M15.5 12.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z"
      />
      <path
        fill="white"
        d="M10.5 19.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z"
      />
      {/* Phone receiver */}
      <path
        fill={iconColor}
        d="M15.5 8.5a1.5 1.5 0 0 1-1.5 1.5h-5a1.5 1.5 0 0 1 0-3h5a1.5 1.5 0 0 1 1.5 1.5z"
      />
    </svg>
  );
}