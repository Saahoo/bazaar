import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

export async function POST(request: NextRequest) {
  try {
    const secret = request.nextUrl.searchParams.get('secret');

    // Verify secret token
    if (secret !== process.env.REVALIDATION_SECRET) {
      return NextResponse.json({ error: 'Invalid secret' }, { status: 401 });
    }

    const body = await request.json();
    const { path, tag, type } = body;

    if (type === 'path' && path) {
      revalidatePath(path);
      return NextResponse.json({ revalidated: true, path, type: 'path' });
    }

    if (type === 'tag' && tag) {
      revalidateTag(tag);
      return NextResponse.json({ revalidated: true, tag, type: 'tag' });
    }

    // Default: revalidate common paths
    revalidatePath('/en');
    revalidatePath('/ps');
    revalidatePath('/fa');
    revalidatePath('/en/search');
    revalidatePath('/ps/search');
    revalidatePath('/fa/search');

    return NextResponse.json({
      revalidated: true,
      paths: ['/en', '/ps', '/fa', '/en/search', '/ps/search', '/fa/search'],
      type: 'bulk'
    });
  } catch (error) {
    console.error('Revalidation error:', error);
    return NextResponse.json({ error: 'Revalidation failed' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  // Simple health check endpoint
  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    message: 'Revalidation endpoint ready. Use POST with secret token.'
  });
}