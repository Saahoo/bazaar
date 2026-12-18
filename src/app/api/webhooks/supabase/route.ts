import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

export async function POST(request: NextRequest) {
  try {
    // Verify Supabase webhook secret
    const signature = request.headers.get('x-supabase-signature');
    const secret = process.env.SUPABASE_WEBHOOK_SECRET;

    if (secret && signature !== secret) {
      console.warn('Invalid webhook signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const payload = await request.json();
    const { table, eventType, record, oldRecord } = payload;

    console.log(`Supabase webhook: ${eventType} on ${table}`, { record: record?.id });

    // Handle different table events
    switch (table) {
      case 'listings':
        await handleListingChange(eventType, record, oldRecord);
        break;
      case 'categories':
        await handleCategoryChange(eventType, record);
        break;
      case 'profiles':
        await handleProfileChange(eventType, record);
        break;
      case 'cities':
        await handleCityChange(eventType, record);
        break;
      default:
        console.log(`Unhandled table: ${table}`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

async function handleListingChange(eventType: string, record: any, oldRecord: any) {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.bazaaraf.store';

  // Revalidate listing detail page
  if (record?.id) {
    revalidatePath(`/en/listing/${record.id}`);
    revalidatePath(`/ps/listing/${record.id}`);
    revalidatePath(`/fa/listing/${record.id}`);
  }

  // Revalidate search pages for the category
  if (record?.category_id) {
    revalidatePath('/en/search');
    revalidatePath('/ps/search');
    revalidatePath('/fa/search');
  }

  // Revalidate homepage for new/updated listings
  if (eventType === 'INSERT' || eventType === 'UPDATE') {
    revalidatePath('/en');
    revalidatePath('/ps');
    revalidatePath('/fa');
  }

  // Revalidate user's dashboard if listing belongs to them
  if (record?.user_id) {
    revalidatePath('/en/dashboard');
    revalidatePath('/ps/dashboard');
    revalidatePath('/fa/dashboard');
  }
}

async function handleCategoryChange(eventType: string, record: any) {
  // Revalidate category-related pages
  revalidatePath('/en');
  revalidatePath('/ps');
  revalidatePath('/fa');
  revalidatePath('/en/search');
  revalidatePath('/ps/search');
  revalidatePath('/fa/search');
  revalidatePath('/en/post-ad');
  revalidatePath('/ps/post-ad');
  revalidatePath('/fa/post-ad');
}

async function handleProfileChange(eventType: string, record: any) {
  if (record?.id) {
    revalidatePath(`/en/profile/${record.id}`);
    revalidatePath(`/ps/profile/${record.id}`);
    revalidatePath(`/fa/profile/${record.id}`);
  }

  // If seller rating changed, revalidate their listings
  if (eventType === 'UPDATE' && record?.seller_rating !== undefined) {
    revalidatePath('/en/search');
    revalidatePath('/ps/search');
    revalidatePath('/fa/search');
  }
}

async function handleCityChange(eventType: string, record: any) {
  // Revalidate search and post-ad pages
  revalidatePath('/en/search');
  revalidatePath('/ps/search');
  revalidatePath('/fa/search');
  revalidatePath('/en/post-ad');
  revalidatePath('/ps/post-ad');
  revalidatePath('/fa/post-ad');
}

// Health check endpoint
export async function GET() {
  return Response.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    message: 'Supabase webhook endpoint ready',
  });
}