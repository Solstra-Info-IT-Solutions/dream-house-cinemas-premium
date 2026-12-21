import { redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const cardStyle = {
  padding: 24,
  border: "1px solid #4a4134",
  background: "#101010",
} as const;

const statusLabel: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  IN_PROGRESS: "In progress",
  CLOSED: "Closed",
};

export default async function AdminPage() {
  if (!(await isAdminRequest())) redirect("/admin/login");

  const [
    categories,
    equipment,
    activeEquipment,
    enquiries,
    newEnquiries,
    inProgressEnquiries,
    projects,
    publishedProjects,
    recentWorks,
    latestEnquiries,
  ] = await Promise.all([
    db.workCategory.count(),
    db.equipmentItem.count(),
    db.equipmentItem.count({ where: { active: true } }),
    db.enquiry.count(),
    db.enquiry.count({ where: { status: "NEW" } }),
    db.enquiry.count({ where: { status: "IN_PROGRESS" } }),
    db.project.count(),
    db.project.count({ where: { published: true } }),
    db.recentWork.count(),
    db.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: { id: true, name: true, email: true, phone: true, subject: true, status: true, createdAt: true },
    }),
  ]);

  const stats = [
    ["Work categories", categories, "Portfolio categories"],
    ["Projects", projects, `${publishedProjects} published`],
    ["Recent Works", recentWorks, "Client updates"],
    ["Equipment", equipment, `${activeEquipment} currently active`],
    ["Total enquiries", enquiries, "All customer requests"],
    ["New enquiries", newEnquiries, "Awaiting first response"],
    ["In progress", inProgressEnquiries, "Follow-up required"],
  ] as const;

  return (
    <main className="site-shell dhc-site" style={{ minHeight: "100vh", padding: "clamp(24px, 5vw, 64px)", color: "#f4f0e9" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div>
          <p className="eyebrow">Dream House Cinemas · CMS</p>
          <h1 className="serif" style={{ fontSize: "clamp(34px, 5vw, 48px)" }}>Admin <em>Dashboard</em></h1>
          <p style={{ color: "#aaa", marginTop: 8 }}>A live overview of website content and customer enquiries.</p>
        </div>
        <form action="/api/admin/logout" method="post">
          <button className="button-line">Sign out</button>
        </form>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginTop: 34 }}>
        {stats.map(([label, value, hint]) => (
          <section key={label} style={cardStyle}>
            <p className="eyebrow">{label}</p>
            <strong style={{ display: "block", fontSize: 36, margin: "10px 0 4px" }}>{value}</strong>
            <small style={{ color: "#aaa" }}>{hint}</small>
          </section>
        ))}
      </div>

      <section style={{ ...cardStyle, marginTop: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <p className="eyebrow">Customer activity</p>
            <h2 className="serif" style={{ fontSize: 28 }}>Latest enquiries</h2>
          </div>
          <a className="button-gold" href="/admin/manage?tab=enquiries">Manage enquiries</a>
        </div>
        {latestEnquiries.length === 0 ? (
          <p style={{ color: "#aaa", padding: "20px 0" }}>No enquiries have been received yet.</p>
        ) : (
          <div style={{ overflowX: "auto", marginTop: 14 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 620, textAlign: "left" }}>
              <thead><tr style={{ color: "#c7a46a" }}>
                {["Customer", "Contact", "Subject", "Status", "Received"].map((heading) => (
                  <th key={heading} style={{ padding: "12px 10px", borderBottom: "1px solid #4a4134" }}>{heading}</th>
                ))}
              </tr></thead>
              <tbody>
                {latestEnquiries.map((item) => (
                  <tr key={item.id}>
                    <td style={{ padding: "14px 10px", borderBottom: "1px solid #302b25" }}>{item.name}</td>
                    <td style={{ padding: "14px 10px", borderBottom: "1px solid #302b25" }}>
                      <a href={`mailto:${item.email}`}>{item.email}</a><br />
                      <small style={{ color: "#aaa" }}>{item.phone}</small>
                    </td>
                    <td style={{ padding: "14px 10px", borderBottom: "1px solid #302b25" }}>{item.subject}</td>
                    <td style={{ padding: "14px 10px", borderBottom: "1px solid #302b25" }}>{statusLabel[item.status] || item.status}</td>
                    <td style={{ padding: "14px 10px", borderBottom: "1px solid #302b25", whiteSpace: "nowrap" }}>{new Date(item.createdAt).toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section style={{ ...cardStyle, marginTop: 24 }}>
        <p className="eyebrow">Content workspace</p>
        <h2 className="serif" style={{ fontSize: 28 }}>Manage website content</h2>
        <p style={{ color: "#aaa", lineHeight: 1.8, maxWidth: 760 }}>
          Manage portfolio categories, featured films, Recent Works, equipment catalogue, customer enquiries and contact location settings from one workspace.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 12 }}><a className="button-gold" href="/admin/manage" style={{ display: "inline-flex" }}>Open CMS manager</a><a className="button-line" href="/admin/page-builder" style={{ display: "inline-flex" }}>Open Page Studio</a></div>
      </section>
    </main>
  );
}
