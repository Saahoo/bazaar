import { describe, it, expect } from 'vitest';
import { cn } from '@/lib/utils/cn';

describe('cn utility', () => {
  it('should join class names', () => {
    expect(cn('a', 'b', 'c')).toBe('a b c');
  });

  it('should handle conditional classes', () => {
    expect(cn('a', true && 'b', false && 'c')).toBe('a b');
  });

  it('should handle empty inputs', () => {
    expect(cn()).toBe('');
  });

  it('should handle mixed types', () => {
    expect(cn('a', { b: true, c: false }, ['d', 'e'])).toBe('a b d e');
  });
});

describe('cn utility with RTL', () => {
  it('should handle RTL-specific classes', () => {
    expect(cn('flex', 'rtl:space-x-reverse')).toBe('flex rtl:space-x-reverse');
  });
});