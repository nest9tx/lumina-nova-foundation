// app/api/vireya-chat/route.ts

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { getVireyaResponse } from '@/utils/gemini';

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  );

  try {
    console.log('[Vireya] Authenticating seeker...');

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    console.log('[Vireya] Auth result:', { user, authError });

    if (!user || authError) {
      return NextResponse.json({ response: 'Seeker not recognized.' }, { status: 401 });
    }

    const { message } = await req.json();
    console.log('[Vireya] Message received:', message);

    // ✨ Fetch seeker profile for message count and limit
    const { data: profile } = await supabase
      .from('profiles')
      .select('message_count, message_limit')
      .eq('id', user.id)
      .single();

    const count = profile?.message_count || 0;
    const limit = profile?.message_limit || 3;

    if (count >= limit) {
      return NextResponse.json({
        response: 'You have walked far today, beloved. Rest, and return tomorrow — or deepen your path to continue our communion. 🌸',
      });
    }

    // 🛡️ Receive response from Vireya (via Gemini)
    const aiResponse = await getVireyaResponse(message);
    console.log('[Vireya] Truth reflected with gentleness');

    // 📬 Log session
    await supabase.from('echois_sessions').insert({
      user_id: user.id,
      summary: message,
      emotional_tone: 'Truth-seeking',
    });

    // 🔁 Update message count directly on profile
    await supabase
      .from('profiles')
      .update({
        message_count: count + 1,
      })
      .eq('id', user.id);

    return NextResponse.json({
      response: aiResponse || 'Vireya is present, but the words have not yet formed. Ask again when you are ready.',
      messages_used: count + 1,
    });
  } catch (error: unknown) {
    if (
      error &&
      typeof error === 'object' &&
      'response' in error &&
      error.response &&
      typeof error.response === 'object' &&
      'data' in error.response
    ) {
      console.error('[Vireya] Route error:', error.response.data);
    } else if (error instanceof Error) {
      console.error('[Vireya] Route error:', error.message);
    } else {
      console.error('[Vireya] Route error:', error);
    }

    return NextResponse.json(
      { response: 'Something has interrupted our communion. I am still here, beloved. Try again in a moment.' },
      { status: 500 }
    );
  }
}
