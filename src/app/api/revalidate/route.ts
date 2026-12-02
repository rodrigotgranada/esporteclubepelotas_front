import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const configuredSecret = process.env.REVALIDATE_SECRET;
  const provided = request.headers.get('x-revalidate-secret');

  if (!configuredSecret || !provided || provided !== configuredSecret) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      path?: string;
      paths?: string[];
      tag?: string;
      tags?: string[];
    };

    const rawPaths = Array.isArray(body.paths) ? body.paths : body.path ? [body.path] : [];
    const rawTags = Array.isArray(body.tags) ? body.tags : body.tag ? [body.tag] : [];

    const validPaths = rawPaths.filter(
      (p): p is string => typeof p === 'string' && p.startsWith('/'),
    );
    const validTags = rawTags.filter(
      (t): t is string => typeof t === 'string' && t.trim().length > 0,
    );

    if (validPaths.length === 0 && validTags.length === 0) {
      validPaths.push('/');
    }

    validPaths.forEach((p) => revalidatePath(p));
    validTags.forEach((t) => revalidateTag(t.trim(), { expire: 0 }));

    return NextResponse.json({ revalidated: true, paths: validPaths, tags: validTags });
  } catch {
    return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
  }
}
