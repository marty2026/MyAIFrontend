import { NextRequest, NextResponse } from 'next/server';

const JAVA_API = process.env.NEXT_PUBLIC_JAVA_API || 'http://localhost:8080';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const scenarios = Array.isArray(body) ? body : (body.scenarios || [body]);
    const res = await fetch(`${JAVA_API}/api/app2/whatif`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenarios }),
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Service unavailable' }, { status: 503 });
  }
}