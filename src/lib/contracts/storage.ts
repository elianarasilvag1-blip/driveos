import { supabase } from "@/integrations/supabase/client";
import { buildContractPdfBlob, type ContractPdfMeta } from "./pdf";

export async function uploadContractPdf(
  companyId: string,
  contractId: string,
  contractNumber: number,
  meta: ContractPdfMeta,
  markdownBody: string,
) {
  const blob = buildContractPdfBlob(meta, markdownBody);
  const path = `${companyId}/${contractId}-${contractNumber}.pdf`;

  const { error: uploadErr } = await supabase.storage
    .from("contracts")
    .upload(path, blob, { contentType: "application/pdf", upsert: true });

  if (uploadErr) throw uploadErr;

  const { data: urlData } = supabase.storage.from("contracts").getPublicUrl(path);
  // bucket is private — use signed URL
  const { data: signed, error: signErr } = await supabase.storage
    .from("contracts")
    .createSignedUrl(path, 60 * 60 * 24 * 365);

  if (signErr) throw signErr;

  const { error: updateErr } = await supabase
    .from("contracts")
    .update({
      pdf_path: path,
      pdf_url: signed.signedUrl,
      status: "final",
      finalized_at: new Date().toISOString(),
    })
    .eq("id", contractId);

  if (updateErr) throw updateErr;

  return { path, url: signed.signedUrl, publicUrl: urlData.publicUrl };
}
