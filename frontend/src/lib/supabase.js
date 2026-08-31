import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://kssfxmbhkvjybxajgotf.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtzc2Z4bWJoa3ZqeWJ4YWpnb3RmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU2Mjc2MzgsImV4cCI6MjA5MTIwMzYzOH0.lmIXHCouI_PoNYn127_Kf-iZgMWTYFla-Yx8rmlVahw";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const BUCKET = "publication_docs";

/**
 * Uploads a PDF file to Supabase Storage and returns its public URL.
 * @param {File} file
 * @returns {Promise<string>} public URL
 */
export async function uploadPdf(file) {
  // Create a unique path: pdfs/<timestamp>_<filename>
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `pdfs/${Date.now()}_${safeName}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: "application/pdf",
    upsert: false,
  });

  if (error) throw new Error("PDF upload failed: " + error.message);

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
