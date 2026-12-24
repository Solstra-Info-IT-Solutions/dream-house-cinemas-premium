import { redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdminRequest())) redirect("/admin/login");

  return (
    <main className="site-shell dhc-site" style={{ minHeight: "100vh", padding: "clamp(24px, 5vw, 64px)", color: "#f4f0e9" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div>
          <p className="eyebrow">Dream House Cinemas · CMS</p>
          <h1 className="serif" style={{ fontSize: "clamp(34px, 5vw, 48px)" }}>Admin <em>Dashboard</em></h1>
          <p style={{ color: "#aaa", marginTop: 8 }}>Manage website content, equipment catalogue and contact settings.</p>
        </div>
        <form action="/api/admin/logout" method="post">
          <button className="button-line">Sign out</button>
        </form>
      </div>

      <section style={{ padding: 24, border: "1px solid #4a4134", background: "#101010", marginTop: 24 }}>
        <p className="eyebrow">Content workspace</p>
        <h2 className="serif" style={{ fontSize: 28 }}>Manage website content</h2>
        <p style={{ color: "#aaa", lineHeight: 1.8, maxWidth: 760 }}>
          Manage Works, Recent Works, work categories, equipment catalogue, website pages and contact settings from one workspace.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 12 }}>
          <a className="button-gold" href="/admin/manage" style={{ display: "inline-flex" }}>Open CMS manager</a>
        </div>
      </section>
    </main>
  );
}
