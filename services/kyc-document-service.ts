/**
 * KYC document uploads + reads — private Supabase Storage `kyc-documents`
 * bucket + `kyc_documents` metadata table (migrations 0021/0022).
 *
 * Files are stored under the uploader's folder (`<uid>/<timestamp>-<type>-<name>`),
 * which both the storage policies (kyc_docs_storage_insert/read) and the
 * kyc_documents_owner_insert RLS policy key on. The bucket is PRIVATE: owners
 * and admins read files only via short-lived signed URLs — there is no public
 * URL, and owners have no update/delete policy by design (KYC evidence is
 * append-only; a wrong upload is superseded by uploading a new file).
 *
 * Silent-RLS gotcha applies on every path here: always check `error` AND that
 * `data` actually came back.
 */

import { createClient } from "@/utils/supabase/client";

const BUCKET = "kyc-documents";

/** Per-file cap, enforced client-side and by the bucket's file_size_limit. */
export const MAX_KYC_DOCUMENT_MB = 10;
export const MAX_KYC_DOCUMENT_BYTES = MAX_KYC_DOCUMENT_MB * 1024 * 1024;

/** The kyc_documents.document_type CHECK values. */
export type KycDocumentType = "passport" | "address" | "selfie" | "other";

/** MIME types the bucket accepts (allowed_mime_types in migration 0021). */
export const ACCEPTED_KYC_DOCUMENT_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;

/** `accept` attribute value for the document file inputs. */
export const KYC_DOCUMENT_FILE_ACCEPT = ACCEPTED_KYC_DOCUMENT_TYPES.join(",");

export interface KycDocument {
  id: string;
  profileId: string;
  storagePath: string;
  /** Raw stored value — passport | address | selfie | other. */
  documentType: string;
  originalName: string | null;
  mimeType: string;
  sizeBytes: number;
  /** Raw kyc_status value — pending | verified | rejected. */
  status: string;
  createdAt: string;
}

type KycDocumentRow = {
  id: string;
  profile_id: string;
  storage_path: string;
  document_type: string;
  original_name: string | null;
  mime_type: string;
  size_bytes: number;
  status: string;
  created_at: string;
};

const DOC_COLUMNS =
  "id, profile_id, storage_path, document_type, original_name, mime_type, size_bytes, status, created_at";

function toKycDocument(r: KycDocumentRow): KycDocument {
  return {
    id: r.id,
    profileId: r.profile_id,
    storagePath: r.storage_path,
    documentType: r.document_type,
    originalName: r.original_name,
    mimeType: r.mime_type,
    sizeBytes: r.size_bytes,
    status: r.status,
    createdAt: r.created_at,
  };
}

/**
 * Pre-upload check; returns a toast message key under
 * founderSettings.verification.toasts, or null when the file is acceptable.
 */
export function validateKycDocumentFile(
  file: File,
): "docUnsupportedType" | "docTooLarge" | null {
  if (!(ACCEPTED_KYC_DOCUMENT_TYPES as readonly string[]).includes(file.type)) {
    return "docUnsupportedType";
  }
  if (file.size > MAX_KYC_DOCUMENT_BYTES) return "docTooLarge";
  return null;
}

/**
 * Storage object keys reject many special characters; keep a recognizable
 * (but safe) tail of the original name — the full original name is preserved
 * in the metadata row.
 */
function sanitizeFileName(name: string): string {
  const safe = name.replace(/[^\w.-]+/g, "_").replace(/_{2,}/g, "_");
  // Keep the tail so the extension survives truncation.
  return safe.slice(-80) || "document";
}

/**
 * Upload one KYC document: storage object first, then the kyc_documents
 * metadata row (kyc_documents_owner_insert RLS). If the metadata insert fails
 * after the storage upload succeeded, the object is orphaned — owners have no
 * storage delete policy by design (evidence is append-only), so the error is
 * surfaced and a retry simply uploads a fresh file under a new unique path.
 */
export async function uploadKycDocument(
  file: File,
  documentType: KycDocumentType,
): Promise<KycDocument> {
  const validation = validateKycDocumentFile(file);
  if (validation === "docUnsupportedType") {
    throw new Error(`Unsupported document type: ${file.type || "unknown"}`);
  }
  if (validation === "docTooLarge") {
    throw new Error(`File exceeds the ${MAX_KYC_DOCUMENT_MB} MB limit`);
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const path = `${user.id}/${Date.now()}-${documentType}-${sanitizeFileName(file.name)}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      contentType: file.type,
      cacheControl: "3600",
    });
  if (uploadError) throw uploadError;

  const { data, error } = await supabase
    .from("kyc_documents")
    .insert({
      profile_id: user.id,
      storage_path: path,
      document_type: documentType,
      original_name: file.name,
      mime_type: file.type,
      size_bytes: file.size,
    })
    .select(DOC_COLUMNS)
    .single();
  if (error) throw error;
  if (!data) throw new Error("Document metadata insert returned no row");
  return toKycDocument(data as KycDocumentRow);
}

/** The signed-in user's own documents, newest first (kyc_documents_owner_read). */
export async function listMyKycDocuments(): Promise<KycDocument[]> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("kyc_documents")
    .select(DOC_COLUMNS)
    .eq("profile_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as KycDocumentRow[]).map(toKycDocument);
}

/**
 * All documents for one profile, newest first. Under the anon key this only
 * returns rows the caller may see — the signed-in admin (kyc_documents_admin_read)
 * or the owner themselves; anyone else silently gets an empty list.
 */
export async function listKycDocumentsForProfile(
  profileId: string,
): Promise<KycDocument[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("kyc_documents")
    .select(DOC_COLUMNS)
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as KycDocumentRow[]).map(toKycDocument);
}

/**
 * Short-lived signed URL for viewing a private document. Works for the owner
 * and for admins (kyc_docs_storage_read / kyc_docs_storage_admin_read).
 */
export async function createKycDocumentSignedUrl(
  storagePath: string,
  expiresInSeconds = 60,
): Promise<string> {
  const supabase = createClient();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(storagePath, expiresInSeconds);
  if (error) throw error;
  if (!data?.signedUrl) throw new Error("No signed URL returned");
  return data.signedUrl;
}
