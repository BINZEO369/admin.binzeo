import { notFound } from "next/navigation";
import { isSuperAdmin, requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function JabiyenAdminPage() {
  const context = await requireAdmin();
  if (!isSuperAdmin(context.access)) notFound();

  return (
    <section className="content">
      <div className="card" style={{ marginBottom: 16 }}>
        <p className="eyebrow">Connected website</p>
        <h2>JABIYEN Admin</h2>
        <p className="muted">
          This module keeps JABIYEN&apos;s project-scoped API and administrator sign-in. Access to this panel and its files is restricted to active BINZEO super administrators.
        </p>
      </div>
      <iframe
        title="JABIYEN website administration"
        src="/jabiyen-admin/"
        loading="eager"
        referrerPolicy="same-origin"
        style={{
          display: "block",
          width: "100%",
          height: "calc(100vh - 220px)",
          minHeight: 640,
          border: "1px solid #dfe3e8",
          borderRadius: 12,
          background: "#f5f6f8",
        }}
      />
    </section>
  );
}
