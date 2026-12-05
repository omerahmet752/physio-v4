import { describe, it, expect, vi } from 'vitest';
import { cn, formatDate, formatPhone, generateSlug, debounce } from './utils';

describe('cn utility', () => {
  it('should join class names', () => {
    expect(cn('a', 'b', 'c')).toBe('a b c');
  });

  it('should handle conditional classes', () => {
    expect(cn('base', true && 'conditional', false && 'hidden')).toBe('base conditional');
  });

  it('should handle object syntax', () => {
    expect(cn({ active: true, disabled: false })).toBe('active');
  });
});

describe('formatDate', () => {
  it('should format date in Turkish locale', () => {
    const date = '2024-12-15';
    const result = formatDate(date);
    expect(result).toContain('15');
    expect(result).toContain('Aralık');
    expect(result).toContain('2024');
  });

  it('should handle invalid dates gracefully', () => {
    const result = formatDate('invalid');
    expect(result).toBe('Geçersiz tarih');
  });
});

describe('formatPhone', () => {
  it('should format Turkish phone numbers', () => {
    expect(formatPhone('05551234567')).toBe('0 (555) 123 45 67');
    expect(formatPhone('5551234567')).toBe('0 (555) 123 45 67');
    expect(formatPhone('+905551234567')).toBe('0 (555) 123 45 67');
  });

  it('should return original if not matching pattern', () => {
    expect(formatPhone('123')).toBe('123');
  });
});

describe('generateSlug', () => {
  it('should generate URL-friendly slugs', () => {
    expect(generateSlug('Fizyoterapi Nedir?')).toBe('fizyoterapi-nedir');
    expect(generateSlug('Bel Ağrısı Tedavisi')).toBe('bel-agrisi-tedavisi');
    expect(generateSlug('  Multiple   Spaces  ')).toBe('multiple-spaces');
  });

  it('should handle Turkish characters', () => {
    expect(generateSlug('İstanbul')).toBe('istanbul');
    expect(generateSlug('Şehir')).toBe('sehir');
    expect(generateSlug('Çocuk')).toBe('cocuk');
    expect(generateSlug('Üniversite')).toBe('universite');
    expect(generateSlug('Ğerekli')).toBe('gerekli');
  });
});

describe('debounce', () => {
  it('should delay function execution', async () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 100);

    debounced();
    debounced();
    debounced();

    expect(fn).not.toHaveBeenCalled();

    await new Promise((resolve) => setTimeout(resolve, 150));

    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should pass arguments correctly', async () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 50);

    debounced('arg1', 'arg2');

    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(fn).toHaveBeenCalledWith('arg1', 'arg2');
  });
});