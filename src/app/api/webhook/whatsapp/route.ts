import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

// Webhook verification (GET)
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log('[MUSA] WhatsApp webhook verified');
    return new Response(challenge, { status: 200 });
  }

  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

// Webhook messages (POST)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('[MUSA] WhatsApp webhook received:', JSON.stringify(body, null, 2));

    // Log inbound message
    const entry = body.entry?.[0];
    const change = entry?.changes?.[0];
    const message = change?.value?.messages?.[0];

    if (message) {
      await supabaseAdmin.from('agent_whatsapp_log').insert({
        direction: 'inbound',
        message_text: message.text?.body || '[media]',
        action_taken: 'logged — no action (Fase 1)',
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[MUSA] WhatsApp webhook error:', error);
    return NextResponse.json({ success: true }); // Always return 200 to WhatsApp
  }
}
