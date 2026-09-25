// Read-only planning report. No retention policy is assumed and no files are deleted.
import { Pool } from "pg";
import { pathToFileURL } from "node:url";

export function retentionDays(value, name) {
  if (!value || !/^[1-9]\d*$/.test(value) || Number(value) > 36500)
    throw new Error(
      `${name} must explicitly specify a positive number of days (maximum 36500).`,
    );
  return Number(value);
}
export async function reportRetention() {
  const reviewed = retentionDays(
    process.env.KYC_RETENTION_DAYS,
    "KYC_RETENTION_DAYS",
  );
  const drafts = retentionDays(
    process.env.KYC_DRAFT_RETENTION_DAYS,
    "KYC_DRAFT_RETENTION_DAYS",
  );
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  const db = await pool.connect();
  try {
    await db.query("begin read only");
    const { rows } = await db.query(
      `
      select
        count(*) filter(where exists(select 1 from public.kyc_submissions s
          where s.profile_id=o.owner and s.status='pending'))::int as protected_by_pending_review,
        count(*) filter(where not exists(select 1 from public.kyc_submissions s
          where s.profile_id=o.owner and s.status='pending')
          and d.reviewed_at < now()-make_interval(days=>$1))::int as reviewed_past_proposed_age,
        count(*) filter(where not exists(select 1 from public.kyc_submissions s
          where s.profile_id=o.owner and s.status='pending')
          and not exists(select 1 from public.kyc_submissions s where d.id=any(s.document_ids))
          and o.created_at < now()-make_interval(days=>$2))::int as drafts_past_proposed_age
      from storage.objects o left join public.kyc_documents d on d.storage_path=o.name
      where o.bucket_id='kyc-documents'`,
      [reviewed, drafts],
    );
    await db.query("commit");
    console.log(
      JSON.stringify(
        {
          mode: "report-only",
          policyApproved: false,
          reviewedDays: reviewed,
          draftDays: drafts,
          counts: rows[0],
          note: "Age estimates only. Policy approval, legal holds and provider/backups must be reviewed before any deletion.",
        },
        null,
        2,
      ),
    );
  } catch {
    await db.query("rollback");
    throw new Error("Retention report failed; no data was changed.");
  } finally {
    db.release();
    await pool.end();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await reportRetention();
