import { describe, it, expect, vi } from 'vitest';
import { notificationTemplates } from '@/lib/webpush/webpush';

describe('Web Push Notification Templates', () => {
  const mockListingTitle = 'Test Car 2024';
  const mockSenderName = 'John Doe';
  const mockNewPrice = '50,000 AFN';
  const mockRating = 5;

  describe('newMessage', () => {
    it('should create correct template for English', () => {
      const template = notificationTemplates.newMessage('John', 'en');
      expect(template.title).toBe('New Message');
      expect(template.body).toContain('John sent you a message');
      expect(template.tag).toBe('message');
      expect(template.data?.type).toBe('message');
    });

    it('should create correct template for Pashto', () => {
      const template = notificationTemplates.newMessage('جان', 'ps');
      expect(template.title).toBe('نوي پیغام');
      expect(template.body).toContain('پیغام لاسلیک');
    });

    it('should create correct template for Dari', () => {
      const template = notificationTemplates.newMessage('جان', 'fa');
      expect(template.title).toBe('پیام جدید');
      expect(template.body).toContain('پیام ارسال کرده است');
    });
  });

  describe('newFavorite', () => {
    it('should create correct template', () => {
      const template = notificationTemplates.newFavorite('Test Car', 'en');
      expect(template.title).toBe('New Favorite');
      expect(template.body).toContain('Test Car');
      expect(template.tag).toBe('favorite');
    });
  });

  describe('priceDrop', () => {
    it('should create correct template with actions', () => {
      const template = notificationTemplates.priceDrop('Test Car', '45,000 AFN', 'en');
      expect(template.title).toBe('Price Drop');
      expect(template.body).toContain('45,000 AFN');
      expect(template.tag).toBe('price-drop');
      expect(template.actions).toBeDefined();
      expect(template.actions?.[0].action).toBe('view');
    });
  });

  describe('listingApproved', () => {
    it('should create correct template', () => {
      const template = notificationTemplates.listingApproved('Test Car', 'en');
      expect(template.title).toBe('Listing Approved');
      expect(template.body).toContain('Test Car');
    });
  });

  describe('newReview', () => {
    it('should create correct template with rating', () => {
      const template = notificationTemplates.newReview('Jane', 5, 'en');
      expect(template.title).toBe('New Review');
      expect(template.body).toContain('5-star');
      expect(template.tag).toBe('review');
    });
  });

  describe('listingExpired', () => {
    it('should create correct template', () => {
      const template = notificationTemplates.listingExpired('Test Car', 'en');
      expect(template.title).toBe('Listing Expired');
      expect(template.body).toContain('Test Car');
      expect(template.tag).toBe('listing-expired');
    });
  });
});