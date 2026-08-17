// app/api/app2/export/route.ts
import { NextRequest, NextResponse } from 'next/server';

const JAVA_API = process.env.NEXT_PUBLIC_JAVA_API || 'http://localhost:8080';

export async function GET(
  req: NextRequest,
  { params }: { params: { format: string } }
) {
  const { format } = params;

  if (!['csv', 'pdf'].includes(format)) {
    return NextResponse.json({ error: 'Invalid format' }, { status: 400 });
  }

  try {
    const res = await fetch(`${JAVA_API}/api/app2/export/${format}`, {
      method: 'GET',
      headers: {
        // 如果有认证，需携带 token
      },
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: text }, { status: res.status });
    }

    // 获取二进制数据
    const blob = await res.blob();
    const contentType = res.headers.get('content-type') || 
      (format === 'csv' ? 'text/csv' : 'application/pdf');

    return new NextResponse(blob, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="properties.${format}"`,
      },
    });
  } catch (error) {
    console.error('Export proxy error:', error);
    return NextResponse.json({ error: 'Service unavailable' }, { status: 503 });
  }
}