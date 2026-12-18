import { describe, it, expect } from 'vitest';
import { LOCALES, isRTL, getDir, DEFAULT_LOCALE } from '@/lib/i18n/config';

describe('i18n config', () => {
  it('should have correct locales', () => {
    expect(LOCALES).toEqual(['en', 'ps', 'fa']);
  });

  it('should have correct default locale', () => {
    expect(DEFAULT_LOCALE).toBe('en');
  });

  describe('isRTL', () => {
    it('should return false for English', () => {
      expect(isRTL('en')).toBe(false);
    });

    it('should return true for Pashto', () => {
      expect(isRTL('ps')).toBe(true);
    });

    it('should return true for Dari', () => {
      expect(isRTL('fa')).toBe(true);
    });
  });

  describe('getDir', () => {
    it('should return ltr for English', () => {
      expect(getDir('en')).toBe('ltr');
    });

    it('should return rtl for Pashto', () => {
      expect(getDir('ps')).toBe('rtl');
    });

    it('should return rtl for Dari', () => {
      expect(getDir('fa')).toBe('rtl');
    });
  });
});