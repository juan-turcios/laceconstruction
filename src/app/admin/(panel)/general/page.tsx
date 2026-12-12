import { requireAdmin } from "@/lib/admin/auth";
import AdminPage from "@/components/admin/AdminPage";
import ContentEditor from "@/components/admin/ContentEditor";
import { mergeSiteContent } from "@/lib/content";
import { saveSite } from "../../actions";

async function Editor() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("site_settings").select("value").eq("key", "site").maybeSingle();
  const value = mergeSiteContent(data?.value);
  return <ContentEditor initial={value} action={saveSite} sectioned />;
}

export default function GeneralPage() {
  return (
    <AdminPage
      title="Textos generales"
      description="Lo que aparece en todas las páginas. Abre un bloque, cambia los textos y pulsa Guardar cambios al final."
    >
      <Editor />
    </AdminPage>
  );
}
