import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import axios from 'axios';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.json({ error: 'Spotify authorization denied' }, { status: 400 });
  }

  if (!code || !state) {
    return NextResponse.json({ error: 'Missing authorization code or state' }, { status: 400 });
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get('spotify_oauth_state')?.value;

  if (!expectedState || state !== expectedState) {
    return NextResponse.json({ error: 'Invalid OAuth state' }, { status: 403 });
  }

  try {
    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    let appUrl = process.env.APP_URL || new URL(request.url).origin;

    if (appUrl.includes('.run.app') && appUrl.startsWith('http:')) {
      appUrl = appUrl.replace('http:', 'https:');
    }

    const redirectUri = `${appUrl}/api/auth/spotify/callback`;

    if (!clientId || !clientSecret) {
      throw new Error('Spotify credentials not configured');
    }

    const tokenResponse = await axios.post(
      'https://accounts.spotify.com/api/token',
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
      }).toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: 'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64'),
        },
        timeout: 10000,
      }
    );

    const { access_token, refresh_token, expires_in } = tokenResponse.data;
    const payload = JSON.stringify({
      type: 'SPOTIFY_AUTH_SUCCESS',
      accessToken: access_token,
      refreshToken: refresh_token,
      expiresIn: expires_in,
    });

    const response = new NextResponse(
      `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Spotify Connected</title></head>
<body>
  <script>
    if (window.opener) {
      window.opener.postMessage(${payload}, window.location.origin);
      window.close();
    } else {
      window.location.href = '/';
    }
  </script>
  <p>Authentication successful. This window should close automatically.</p>
</body>
</html>`,
      {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      }
    );

    response.cookies.delete('spotify_oauth_state');
    return response;
  } catch (err: unknown) {
    console.error('Spotify token exchange error:', err instanceof Error ? err.message : 'Unknown error');
    return NextResponse.json({ error: 'Failed to exchange token' }, { status: 500 });
  }
}
