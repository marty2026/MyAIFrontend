import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const apiUrl = process.env.NEXT_PUBLIC_JAVA_API || 'http://localhost:8080';
    
    // Build query string for backend
    const queryString = searchParams.toString();
    const backendUrl = queryString 
      ? `${apiUrl}/api/app2/stats?${queryString}` 
      : `${apiUrl}/api/app2/stats`;

    console.log('API Route: Forwarding request to:', backendUrl);

    const response = await fetch(backendUrl, {
      cache: 'no-store',
    });

    console.log('API Route: Backend response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Route: Backend error:', errorText);
      return NextResponse.json(
        { error: 'Failed to fetch stats from backend', details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('API Route: Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: String(error) },
      { status: 500 }
    );
  }
}