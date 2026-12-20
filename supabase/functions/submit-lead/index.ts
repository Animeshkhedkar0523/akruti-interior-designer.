// Supabase Edge Function: `submit-lead`
// Public contact form endpoint with honeypot spam trap, simple per-IP rate limit,
// server-side field validation, DB insert via service role, and optional Resend email alert.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 24);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const resendKey = Deno.env.get('RESEND_API_KEY') || '';
    const notifyEmail = Deno.env.get('LEADS_NOTIFY_EMAIL') || '';

    const payload = await req.json();

    // Honeypot check: bots fill hidden `website` field
    if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const name = String(payload.name ?? '').trim().slice(0, 120);
    const phone = String(payload.phone ?? '').trim().slice(0, 32);
    const email = String(payload.email ?? '').trim().slice(0, 160);
    const propertyType = String(payload.propertyType ?? '3BHK').trim().slice(0, 40);
    const budget = String(payload.budget ?? '').trim().slice(0, 80);
    const message = String(payload.message ?? '').trim().slice(0, 2000);
    const sourcePage = String(payload.sourcePage ?? '/').trim().slice(0, 120);

    if (name.length < 2 || phone.length < 7) {
      return new Response(JSON.stringify({ error: 'Please provide your name and phone number.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceKey);
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('cf-connecting-ip') ||
      'unknown';
    const ipHash = await sha256Hex(`akruti:${ip}`);

    // Rate limit: max 5 submissions per IP in 15 minutes
    const windowStart = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { count } = await adminClient
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('ip_hash', ipHash)
      .gte('created_at', windowStart);

    if ((count ?? 0) >= 5) {
      return new Response(
        JSON.stringify({ error: 'Too many requests. Please try again in a few minutes or message us on WhatsApp.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data, error } = await adminClient
      .from('leads')
      .insert({
        name,
        phone,
        email,
        property_type: propertyType,
        budget,
        message,
        source_page: sourcePage,
        ip_hash: ipHash,
        status: 'new',
      })
      .select('id')
      .single();

    if (error) throw error;

    // Optional email notification via Resend
    if (resendKey && notifyEmail) {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Akruti Website <leads@akrutiinteriordesigner.com>',
          to: [notifyEmail],
          subject: `New Inquiry: ${name} (${propertyType})`,
          text: `Name: ${name}\nPhone: ${phone}\nEmail: ${email}\nProperty: ${propertyType}\nBudget: ${budget}\nSource: ${sourcePage}\n\n${message}`,
        }),
      }).catch(() => {});
    }

    return new Response(JSON.stringify({ ok: true, id: data.id }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Submission failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
