// Supabase Edge Function: `publish`
// Verifies authenticated user's role (`owner` or `admin`), compiles an immutable
// published snapshot across all CMS tables, uploads `published/site.json` to Storage,
// records a `content_versions` entry + `audit_log` row, and triggers DEPLOY_HOOK_URL.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const deployHookUrl = Deno.env.get('DEPLOY_HOOK_URL') || '';

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authErr,
    } = await userClient.auth.getUser();
    if (authErr || !user) {
      return new Response(JSON.stringify({ error: 'Invalid session' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceKey);
    const { data: profile } = await adminClient
      .from('profiles')
      .select('role, email')
      .eq('id', user.id)
      .single();

    if (!profile || !['owner', 'admin'].includes(profile.role)) {
      return new Response(JSON.stringify({ error: 'Forbidden: admin or owner role required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json().catch(() => ({}));
    const label = typeof body.label === 'string' && body.label.trim() ? body.label.trim() : 'Manual publish';

    // Promote draft -> published on key tables
    const [
      settingsRes,
      heroRes,
      navRes,
      footerRes,
      pagesRes,
      servicesRes,
      projectsRes,
      galleryRes,
      baRes,
      reviewsRes,
      processRes,
      whyRes,
      trustRes,
      countersRes,
      redirectsRes,
    ] = await Promise.all([
      adminClient.from('site_settings').select('*').eq('id', 1).single(),
      adminClient.from('hero_film').select('*').eq('id', 1).single(),
      adminClient.from('navigation').select('*').eq('id', 1).single(),
      adminClient.from('footer').select('*').eq('id', 1).single(),
      adminClient.from('pages').select('*').order('nav_order'),
      adminClient.from('services').select('*').order('sort_order'),
      adminClient.from('projects').select('*').order('sort_order'),
      adminClient.from('gallery_photos').select('*').order('sort_order'),
      adminClient.from('before_after_pairs').select('*').order('sort_order'),
      adminClient.from('reviews').select('*').order('sort_order'),
      adminClient.from('process_steps').select('*').order('sort_order'),
      adminClient.from('why_points').select('*').order('sort_order'),
      adminClient.from('trust_items').select('*').order('sort_order'),
      adminClient.from('counters').select('*').order('sort_order'),
      adminClient.from('redirects').select('*'),
    ]);

    const nowIso = new Date().toISOString();
    const publishedSettings = settingsRes.data?.draft ?? {};
    const publishedHero = heroRes.data?.draft ?? {};
    const publishedNav = navRes.data?.draft ?? {};
    const publishedFooter = footerRes.data?.draft ?? {};

    await Promise.all([
      adminClient.from('site_settings').update({ published: publishedSettings, published_at: nowIso }).eq('id', 1),
      adminClient.from('hero_film').update({ published: publishedHero }).eq('id', 1),
      adminClient.from('navigation').update({ published: publishedNav }).eq('id', 1),
      adminClient.from('footer').update({ published: publishedFooter }).eq('id', 1),
      ...(pagesRes.data ?? [])
        .filter((p) => p.status !== 'hidden')
        .map((p) =>
          adminClient.from('pages').update({ published: p.draft, status: 'published' }).eq('id', p.id)
        ),
    ]);

    const snapshot = {
      version: 1,
      publishedAt: nowIso,
      publishedBy: profile.email,
      label,
      settings: publishedSettings,
      heroFilm: publishedHero,
      navigation: publishedNav,
      footer: publishedFooter,
      pages: (pagesRes.data ?? []).filter((p) => p.status !== 'hidden').map((p) => ({
        slug: p.slug,
        title: p.title,
        template: p.template,
        status: 'published',
        showInNav: p.show_in_nav,
        navOrder: p.nav_order,
        seo: p.seo,
        sections: p.draft?.sections ?? [],
      })),
      services: (servicesRes.data ?? []).filter((s) => s.enabled).map((s) => ({ ...s.draft, id: s.slug })),
      projects: (projectsRes.data ?? []).filter((p) => p.status === 'published').map((p) => ({ ...p.draft, slug: p.slug })),
      gallery: (galleryRes.data ?? []).filter((g) => g.status === 'published'),
      beforeAfter: (baRes.data ?? []).filter((b) => b.enabled),
      reviews: (reviewsRes.data ?? []).filter((r) => r.visible),
      processSteps: processRes.data ?? [],
      whyPoints: whyRes.data ?? [],
      trustItems: trustRes.data ?? [],
      counters: countersRes.data ?? [],
      redirects: redirectsRes.data ?? [],
    };

    const jsonBytes = new TextEncoder().encode(JSON.stringify(snapshot, null, 2));
    const { error: uploadErr } = await adminClient.storage
      .from('published')
      .upload('site.json', jsonBytes, {
        contentType: 'application/json',
        upsert: true,
      });

    if (uploadErr) {
      throw uploadErr;
    }

    await adminClient.from('content_versions').insert({
      entity: 'site',
      entity_id: 'global',
      snapshot,
      action: 'publish',
      label,
      author: user.id,
      author_email: profile.email,
    });

    await adminClient.from('audit_log').insert({
      actor_id: user.id,
      actor_email: profile.email,
      action: 'publish',
      entity: 'site',
      entity_id: 'global',
      diff_summary: `Published snapshot: "${label}"`,
    });

    let deployStatus: 'triggered' | 'skipped' | 'failed' = 'skipped';
    if (deployHookUrl) {
      try {
        const hookRes = await fetch(deployHookUrl, { method: 'POST' });
        deployStatus = hookRes.ok ? 'triggered' : 'failed';
      } catch {
        deployStatus = 'failed';
      }
    }

    return new Response(
      JSON.stringify({ ok: true, publishedAt: nowIso, label, deployStatus }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Publish failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
