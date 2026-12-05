import { expect, vi } from 'vitest';
import '@testing-library/jest-dom';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  useSearchParams: () => ({
    get: vi.fn(),
  }),
  usePathname: () => '/',
}));

// Mock next-auth/react
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    data: null,
    status: 'unauthenticated',
  }),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
    button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
  useAnimation: () => ({
    start: vi.fn(),
    stop: vi.fn(),
  }),
}));

// Mock lucide-react
vi.mock('lucide-react', () => {
  const icons = [
    'Calendar', 'Clock', 'CheckCircle', 'XCircle', 'ArrowRight', 'Plus',
    'User', 'Mail', 'Phone', 'Settings', 'LogOut', 'Shield', 'Camera',
    'FileText', 'Home', 'Bell', 'Eye', 'EyeOff', 'Loader2', 'AlertCircle',
    'ChevronRight', 'ChevronLeft', 'Menu', 'X', 'Sun', 'Moon', 'Star',
    'Heart', 'Dumbbell', 'Brain', 'Stethoscope', 'Zap', 'Users', 'Baby',
    'Flower2', 'Sparkles', 'Share2', 'Tag', 'MapPin', 'MapPin', 'ArrowLeft',
  ];

  const mockComponents = icons.reduce((acc, name) => {
    acc[name] = ({ className, ...props }: any) => (
      <svg className={className} {...props} data-testid={`icon-${name.toLowerCase()}`} />
    );
    return acc;
  }, {} as Record<string, any>);

  return mockComponents;
});

// Global test utilities
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});