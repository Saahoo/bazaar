import type { Locale } from '@/lib/i18n/config';

/**
 * Localization utilities for Pashto/Dari markets
 */

/**
 * Convert Western digits to Eastern Arabic digits (used in Dari/Pashto)
 */
export const toEasternArabicDigits = (num: string | number): string => {
  const westernToEastern: Record<string, string> = {
    '0': '۰',
    '1': '۱',
    '2': '۲',
    '3': '۳',
    '4': '۴',
    '5': '۵',
    '6': '۶',
    '7': '۷',
    '8': '۸',
    '9': '۹',
  };
  return String(num).replace(/[0-9]/g, (d) => westernToEastern[d] || d);
};

/**
 * Convert Eastern Arabic digits to Western digits
 */
export const fromEasternArabicDigits = (str: string): string => {
  const easternToWestern: Record<string, string> = {
    '۰': '0',
    '۱': '1',
    '۲': '2',
    '۳': '3',
    '۴': '4',
    '۵': '5',
    '۶': '6',
    '۷': '7',
    '۸': '8',
    '۹': '9',
  };
  return str.replace(/[۰-۹]/g, (d) => easternToWestern[d] || d);
};

/**
 * Format number with locale-specific digits
 */
export const formatNumberWithLocale = (num: number, locale: Locale): string => {
  const formatted = num.toLocaleString(locale === 'en' ? 'en-US' : 'fa-IR');
  if (locale === 'ps' || locale === 'fa') {
    return toEasternArabicDigits(formatted);
  }
  return formatted;
};

/**
 * Format currency with locale-specific digits and symbol placement
 */
export const formatCurrencyWithLocale = (
  amount: number,
  currency: 'AFN' | 'USD',
  locale: Locale
): string => {
  const amountFormatted = formatNumberWithLocale(amount, locale);

  switch (locale) {
    case 'fa':
      return currency === 'AFN' ? `${amountFormatted} افغانی` : `$${amountFormatted}`;
    case 'ps':
      return currency === 'AFN' ? `${amountFormatted} افغانۍ` : `$${amountFormatted}`;
    default:
      return currency === 'AFN' ? `AFN ${amountFormatted}` : `$${amountFormatted}`;
  }
};

/**
 * Generate WhatsApp deep link for contacting seller
 */
export const generateWhatsAppLink = (
  phone: string,
  message?: string,
  locale: Locale = 'en'
): string => {
  // Clean phone number - remove spaces, dashes, plus
  const cleanPhone = phone.replace(/[\s\-+]/g, '');

  // Default messages per locale
  const defaultMessages: Record<Locale, string> = {
    en: 'Hello, I\'m interested in your listing.',
    ps: 'سلام، ما د ستاسو اعلان په توګه یې دلاسلی یم.',
    fa: 'سلام، من در آگهی شما علاقه دارم.',
  };

  const text = message || defaultMessages[locale];
  const encodedText = encodeURIComponent(text);

  // WhatsApp deep link format
  return `https://wa.me/${cleanPhone}?text=${encodedText}`;
};

/**
 * Generate WhatsApp link with listing context
 */
export const generateWhatsAppLinkForListing = (
  phone: string,
  listingTitle: string,
  listingUrl: string,
  locale: Locale = 'en'
): string => {
  const messages: Record<Locale, string> = {
    en: `Hi, I'm interested in "${listingTitle}". Link: ${listingUrl}`,
    ps: `سلام، ما د "${listingTitle}" په اړه دلاسلی یم. لنک: ${listingUrl}`,
    fa: `سلام، من در "${listingTitle}" علاقه دارم. لینک: ${listingUrl}`,
  };

  return generateWhatsAppLink(phone, messages[locale], locale);
};

/**
 * Generate SMS link for contacting seller
 */
export const generateSMSLink = (phone: string, message?: string, locale: Locale = 'en'): string => {
  const cleanPhone = phone.replace(/[\s\-+]/g, '');
  const defaultMessages: Record<Locale, string> = {
    en: `Hi, I'm interested in your listing.`,
    ps: `سلام، ما د ستاسو اعلان په توګه یې دلاسلی یم.`,
    fa: `سلام، من در آگهی شما علاقه دارم.`,
  };
  const text = message || defaultMessages[locale];
  return `sms:${cleanPhone}?body=${encodeURIComponent(text)}`;
};

/**
 * Generate phone call link
 */
export const generateCallLink = (phone: string): string => {
  const cleanPhone = phone.replace(/[\s\-+]/g, '');
  return `tel:${cleanPhone}`;
};

/**
 * Generate Telegram deep link
 */
export const generateTelegramLink = (username: string, message?: string): string => {
  const cleanUsername = username.replace('@', '');
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://t.me/${cleanUsername}${text}`;
};

/**
 * Jalali (Persian/Solar Hijri) date utilities
 * Note: This is a simplified implementation. For production, use moment-jalaali or similar library.
 */

const JALALI_MONTHS: Record<string, string> = {
  '01': 'فروردین',
  '02': 'اردیبهشت',
  '03': 'خرداد',
  '04': 'تیر',
  '05': 'مرداد',
  '06': 'شهریور',
  '07': 'مهر',
  '08': 'آبان',
  '09': 'آذر',
  '10': 'دی',
  '11': 'بهمن',
  '12': 'اسفند',
};

const JALALI_MONTHS_PS: Record<string, string> = {
  '01': 'وری',
  '02': 'غبرګولی',
  '03': 'غبرګولی دوم',
  '04': 'چنګاښ',
  '05': 'زمری',
  '06': 'وږی',
  '07': 'سلواغه',
  '08': 'تله',
  '09': 'لرمه',
  '10': 'مرغومی',
  '11': 'سلواغه دوهم',
  '12': 'کب',
};

/**
 * Convert Gregorian date to Jalali (approximate - use moment-jalaali for accuracy)
 */
export const gregorianToJalali = (date: Date): { year: number; month: number; day: number } => {
  const gy = date.getFullYear();
  const gm = date.getMonth() + 1;
  const gd = date.getDate();

  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy: number;

  if (gy > 1600) {
    jy = 979;
    gy -= 1600;
  } else {
    jy = 0;
    gy -= 621;
  }

  const gy2 = gm > 2 ? gy + 1 : gy;
  const days = 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) - 80 + gd + g_d_m[gm - 1];

  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;

  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }

  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);

  return { year: jy, month: jm, day: jd };
};

/**
 * Format date in Jalali calendar
 */
export const formatJalaliDate = (
  date: Date | string,
  locale: Locale = 'fa'
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const { year, month, day } = gregorianToJalali(dateObj);

  const monthStr = month.toString().padStart(2, '0');
  const dayStr = day.toString().padStart(2, '0');

  if (locale === 'ps') {
    return `${toEasternArabicDigits(dayStr)} ${JALALI_MONTHS_PS[monthStr] || monthStr} ${toEasternArabicDigits(year)}`;
  }

  return `${toEasternArabicDigits(dayStr)} ${JALALI_MONTHS[monthStr] || monthStr} ${toEasternArabicDigits(year)}`;
};

/**
 * Get current Jalali date
 */
export const getCurrentJalaliDate = (locale: Locale = 'fa'): string => {
  return formatJalaliDate(new Date(), locale);
};

/**
 * Format relative time (e.g., "2 hours ago") with locale
 */
export const formatRelativeTime = (date: Date | string, locale: Locale): string => {
  const now = new Date();
  const target = typeof date === 'string' ? new Date(date) : date;
  const diffMs = now.getTime() - target.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  const labels: Record<Locale, Record<string, string>> = {
    en: {
      now: 'Just now',
      minute: 'minute',
      minutes: 'minutes',
      hour: 'hour',
      hours: 'hours',
      day: 'day',
      days: 'days',
    },
    ps: {
      now: 'اوس',
      minute: 'منټ',
      minutes: 'منټونه',
      hour: 'ساعت',
      hours: 'ساعتونه',
      day: 'ورځ',
      days: 'ورځې',
    },
    fa: {
      now: 'الان',
      minute: 'دقیقه',
      minutes: 'دقیقه‌ها',
      hour: 'ساعت',
      hours: 'ساعت‌ها',
      day: 'روز',
      days: 'روزها',
    },
  };

  const l = labels[locale];

  if (diffSec < 60) return l.now;
  if (diffMin < 60) return `${formatNumberWithLocale(diffMin, locale)} ${diffMin === 1 ? l.minute : l.minutes}`;
  if (diffHour < 24) return `${formatNumberWithLocale(diffHour, locale)} ${diffHour === 1 ? l.hour : l.hours}`;
  if (diffDay < 30) return `${formatNumberWithLocale(diffDay, locale)} ${diffDay === 1 ? l.day : l.days}`;

  return formatJalaliDate(date, locale);
};