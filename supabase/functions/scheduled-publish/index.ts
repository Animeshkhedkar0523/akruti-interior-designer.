// Supabase Edge Function: `scheduled-publish`
// Triggered on a cron schedule (e.g. every 5 minutes via pg_cron or Supabase Schedule)
// Publishes any pending `scheduled_publishes` row whose `publish_at <= now()`.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

Deno.serve(async () => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const deployHookUrl = Deno.env.get('DEPLOY_HOOK_URL') || '';

  const adminClient = createClient(supabaseUrl, serviceKey);
  const nowIso = new Date().toISOString();

  const { data: due } = await adminClient
    .from('scheduled_publishes')
    .select('*')
    .eq('status', 'pending')
    .lte('publish_at', nowIso)
    .order('publish_at');

  if (!due || due.length === 0) {
    return new Response(JSON.stringify({ ok: true, published: 0 }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let count = 0;
  for (const job of due) {
    try {
      // Promote settings & trigger deploy hook
      const { data: settings } = await adminClient.from('site_settings').select('draft').eq('id', 1).single();
      if (settings?.draft) {
        await adminClient.from('site_settings').update({ published: settings.draft, published_at: nowIso }).eq('id', 1);
      }
      if (deployHookUrl) {
        await fetch(deployHookUrl, { method: 'POST' });
      }
      await adminClient
        .from('scheduled_publishes')
        .update({ status: 'published', executed_at: nowIso })
        .eq('id', job.id);
      await adminClient.from('audit_log').insert({
        action: 'scheduled_publish',
        entity: 'site',
        entity_id: job.id,
        diff_summary: `Scheduled publish executed: "${job.label}"`,
      });
      count++;
    } catch {
      await adminClient
        .from('scheduled_publishes')
        .update({ status: 'failed', executed_at: nowIso })
        .eq('id', job.id);
    }
  }

  return new Response(JSON.stringify({ ok: true, published: count }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
