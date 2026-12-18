import webpush from 'web-push';

// VAPID keys for Web Push (generate with: web-push generate-vapid-keys)
const vapidKeys = {
  publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '',
  privateKey: process.env.VAPID_PRIVATE_KEY || '',
};

webpush.setVapidDetails(
  'mailto:admin@bazaaraf.store',
  vapidKeys.publicKey,
  vapidKeys.privateKey
);

export interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface PushPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  image?: string;
  data?: {
    url?: string;
    listingId?: string;
    conversationId?: string;
    type?: 'message' | 'listing' | 'favorite' | 'review' | 'system';
  };
  actions?: Array<{
    action: string;
    title: string;
    icon?: string;
  }>;
  requireInteraction?: boolean;
  silent?: boolean;
  tag?: string;
  renotify?: boolean;
  vibrate?: number[];
}

export async function sendPushNotification(
  subscription: PushSubscription,
  payload: PushPayload
): Promise<boolean> {
  try {
    const pushPayload = {
      ...payload,
      icon: payload.icon || '/icon-192.png',
      badge: payload.badge || '/badge-72.png',
      vibrate: payload.vibrate || [200, 100, 200],
      timestamp: Date.now(),
    };

    await webpush.sendNotification(subscription, JSON.stringify(pushPayload));
    return true;
  } catch (error: unknown) {
    const err = error as Error & { statusCode?: number };
    if (err.statusCode === 410 || err.statusCode === 404) {
      // Subscription expired or invalid
      console.warn('Push subscription expired:', err.message);
      return false;
    }
    console.error('Push notification failed:', error);
    throw error;
  }
}

export async function sendPushToMultiple(
  subscriptions: PushSubscription[],
  payload: PushPayload
): Promise<{ success: number; failed: number }> {
  const results = await Promise.allSettled(
    subscriptions.map((sub) => sendPushNotification(sub, payload))
  );

  let success = 0;
  let failed = 0;

  results.forEach((result) => {
    if (result.status === 'fulfilled' && result.value) {
      success++;
    } else {
      failed++;
    }
  });

  return { success, failed };
}

// Predefined notification templates
export const notificationTemplates = {
  newMessage: (senderName: string, locale: string) => ({
    title: locale === 'ps' ? 'نوي پیغام' : locale === 'fa' ? 'پیام جدید' : 'New Message',
    body: locale === 'ps'
      ? `${senderName} یې تاسو ته پیغام لاسلیک.`
      : locale === 'fa'
      ? `${senderName} به شما پیام ارسال کرده است.`
      : `${senderName} sent you a message.`,
    tag: 'message',
    data: { type: 'message' as const },
  }),

  newFavorite: (listingTitle: string, locale: string) => ({
    title: locale === 'ps' ? 'نوي لیدلی' : locale === 'fa' ? 'مورد علاقه جدید' : 'New Favorite',
    body: locale === 'ps'
      ? 'ک حد `' + listingTitle + '` ته لیدلی اضافه کړه.'
      : locale === 'fa'
      ? 'کاربر `' + listingTitle + '` را به علاقه‌مندی‌ها اضافه کرد.'
      : 'Someone added ' + listingTitle + ' to favorites.',
    tag: 'favorite',
    data: { type: 'favorite' as const },
  }),

  priceDrop: (listingTitle: string, newPrice: string, locale: string) => ({
    title: locale === 'ps' ? 'قیمت راګرځول' : locale === 'fa' ? 'کاهش قیمت' : 'Price Drop',
    body: locale === 'ps'
      ? `${listingTitle} اوس ${newPrice} کې موجود دی.`
      : locale === 'fa'
      ? `${listingTitle} اکنون با قیمت ${newPrice} موجود است.`
      : `${listingTitle} is now ${newPrice}.`,
    tag: 'price-drop',
    data: { type: 'listing' as const },
    actions: [{ action: 'view', title: locale === 'ps' ? 'ولټول' : locale === 'fa' ? 'مشاهده' : 'View' }],
  }),

  listingApproved: (listingTitle: string, locale: string) => ({
    title: locale === 'ps' ? 'اعلان تایید شوه' : locale === 'fa' ? 'آگهی تایید شد' : 'Listing Approved',
    body: locale === 'ps'
      ? 'ستاسو اعلان `' + listingTitle + '` تایید شو او اوس فعال دی.'
      : locale === 'fa'
      ? 'آگهی شما `' + listingTitle + '` تایید شد و اکنون فعال است.'
      : 'Your listing ' + listingTitle + ' has been approved and is now live.',
    tag: 'listing-approved',
    data: { type: 'listing' as const },
  }),

  newReview: (reviewerName: string, rating: number, locale: string) => ({
    title: locale === 'ps' ? 'نوي ارزونه' : locale === 'fa' ? 'نظر جدید' : 'New Review',
    body: locale === 'ps'
      ? `${reviewerName} تاسو ته ${rating} ستوري ارزونه ورکړه.`
      : locale === 'fa'
      ? `${reviewerName} به شما ${rating} ستاره امتیاز داد.`
      : `${reviewerName} gave you a ${rating}-star review.`,
    tag: 'review',
    data: { type: 'review' as const },
  }),

  listingExpired: (listingTitle: string, locale: string) => ({
    title: locale === 'ps' ? 'اعلان منقضی شوه' : locale === 'fa' ? 'آگهی منقضی شد' : 'Listing Expired',
    body: locale === 'ps'
      ? 'ستاسو اعلان `' + listingTitle + '` منقضی شوه.'
      : locale === 'fa'
      ? 'آگهی شما `' + listingTitle + '` منقضی شد.'
      : 'Your listing ' + listingTitle + ' has expired.',
    tag: 'listing-expired',
    data: { type: 'listing' as const },
  }),
};

export function getTemplate(
  type: keyof typeof notificationTemplates,
  ...args: unknown[]
): PushPayload {
  const template = notificationTemplates[type];
  if (!template) {
    throw new Error(`Unknown notification type: ${type}`);
  }
  return template(...args);
}