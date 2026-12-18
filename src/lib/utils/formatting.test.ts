import { describe, it, expect } from 'vitest';
import { formatPrice, formatNumber, formatDate, formatNumberWithLocale, toEasternArabicDigits } from '@/lib/utils/formatting';

describe('formatting utilities', () => {
  describe('formatPrice', () => {
    it('should format price in AFN', () => {
      expect(formatPrice(1000000, 'AFN', 'en')).toContain('1,000,000');
      expect(formatPrice(1000000, 'AFN', 'fa')).toContain('۱,۰۰۰,۰۰۰');
      expect(formatPrice(1000000, 'AFN', 'ps')).toContain('۱,۰۰۰,۰۰۰');
    });

    it('should format price in USD', () => {
      expect(formatPrice(5000, 'USD', 'en')).toContain('$5,000');
      expect(formatPrice(5000, 'USD', 'fa')).toContain('۵,۰۰۰');
    });

    it('should handle zero price', () => {
      expect(formatPrice(0, 'AFN', 'en')).toBe('0');
    });

    it('should handle decimal prices', () => {
      expect(formatPrice(1234.56, 'USD', 'en')).toContain('1,234.56');
    });
  });

  describe('formatNumber', () => {
    it('should format numbers with commas', () => {
      expect(formatNumber(1000000, 'en')).toBe('1,000,000');
      expect(formatNumber(1000000, 'fa')).toBe('۱,۰۰۰,۰۰۰');
      expect(formatNumber(1000000, 'ps')).toBe('۱,۰۰۰,۰۰۰');
    });

    it('should handle small numbers', () => {
      expect(formatNumber(42, 'en')).toBe('42');
    });

    it('should handle decimals', () => {
      expect(formatNumber(1234.56, 'en')).toBe('1,234.56');
    });
  });

  describe('formatDate', () => {
    it('should format dates correctly for each locale', () => {
      const date = new Date('2024-03-15');
      expect(formatDate(date, 'en')).toContain('Mar');
      expect(formatDate(date, 'fa')).toContain('مارس');
      expect(formatDate(date, 'ps')).toContain('مارس');
    });

    it('should handle different date formats', () => {
      const date = new Date('2024-12-25');
      const result = formatDate(date, 'en', { year: 'numeric', month: 'long', day: 'numeric' });
      expect(result).toContain('December');
    });
  });

  describe('formatNumberWithLocale', () => {
    it('should format numbers with Eastern Arabic digits for Dari/Pashto', () => {
      expect(formatNumberWithLocale(1000000, 'fa')).toBe('۱,۰۰۰,۰۰۰');
      expect(formatNumberWithLocale(1000000, 'ps')).toBe('۱,۰۰۰,۰۰۰');
      expect(formatNumberWithLocale(1000000, 'en')).toBe('1,000,000');
    });

    it('should handle small numbers', () => {
      expect(formatNumberWithLocale(42, 'fa')).toBe('۴۲');
      expect(formatNumberWithLocale(42, 'en')).toBe('42');
    });
  });

  describe('toEasternArabicDigits', () => {
    it('should convert western digits to eastern arabic', () => {
      expect(toEasternArabicDigits(12345)).toBe('۱۲۳۴۵');
      expect(toEasternArabicDigits('9876543210')).toBe('۹۸۷۶۵۴۳۲۱۰');
      expect(toEasternArabicDigits('0')).toBe('۰');
    });

    it('should handle string inputs', () => {
      expect(toEasternArabicDigits('100')).toBe('۱۰۰');
    });
  });
});