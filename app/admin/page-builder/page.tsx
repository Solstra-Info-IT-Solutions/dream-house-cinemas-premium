"use client";

import { useEffect, useMemo, useState } from "react";

type Section = {
  id: string; pageKey: string; sectionKey: string; type: string;
  content: Record<string, unknown>; sortOrder: number; published: boolean;
};
type Asset = {
  id: string; filename: string; url: string; mimeType: string;
  sizeBytes: string | number; altText: string; folder: string;
  storageProvider: string; createdAt: string;
};
const pages = ["home", "about", "production", "contact", "rental"];
const types = ["hero", "text", "image", "gallery", "video", "cta", "split"];
const fieldStyle: React.CSSProperties = {
  width: "100%", padding: "11px 13px", marginTop: 6, background: "#080808",
  border: "1px solid #514a3e", color: "#f4f0e9", font: "inherit",
};
const panel: React.CSSProperties = {
  padding: 22, border: "1px solid #4a4134", background: "#101010", marginBottom: 18,
};
const goldButton: React.CSSProperties = {
  border: "1px solid #c7a46a", background: "#c7a46a", color: "#080808",
  padding: "10px 15px", cursor: "pointer", fontWeight: 600,
};
const lineButton: React.CSSProperties = {
  border: "1px solid #776b58", background: "transparent", color: "#f4f0e9",
  padding: "8px 12px", cursor: "pointer",
};

export default function PageBuilderPage() {
  const [tab, setTab] = useState<"builder" | "media">("builder");
  const [pageKey, setPageKey] = useState("home");
  const [sections, setSections] = useState<Section[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [editingId, setEditingId] = useState("");
  const [sectionKey, setSectionKey] = useState("");
  const [type, setType] = useState("hero");
  const [eyebrow, setEyebrow] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [published, setPublished] = useState(true);
  const [assetUrl, setAssetUrl] = useState("");
  const [assetName, setAssetName] = useState("");
  const [assetAlt, setAssetAlt] = useState("");
  const [assetFolder, setAssetFolder] = useState("general");
  const [assetMime, setAssetMime] = useState("image/jpeg");
  const [editingAssetId, setEditingAssetId] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function requestJson(url: string, init?: RequestInit) {
    const response = await fetch(url, init);
    if (response.status === 401) {
      window.location.href = "/admin/login";
      throw new Error("Admin session expired. Please sign in again.");
    }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed.");
    return data;
  }

  async function loadSections(key = pageKey) {
    const data = await requestJson("/api/admin/page-sections?pageKey=" + encodeURIComponent(key));
    setSections(data.sections || []);
  }
  async function loadAssets() {
    const data = await requestJson("/api/admin/media-assets");
    setAssets(data.assets || []);
  }
  useEffect(() => {
    loadSections().catch((error) => setMessage(error.message));
    loadAssets().catch((error) => setMessage(error.message));
  }, []);
  useEffect(() => {
    loadSections(pageKey).catch((error) => setMessage(error.message));
  }, [pageKey]);

  const content = useMemo(() => ({
    eyebrow, title, description, imageUrl, altText, ctaLabel, ctaUrl,
  }), [eyebrow, title, description, imageUrl, altText, ctaLabel, ctaUrl]);

  function startEdit(section: Section) {
    const value = section.content || {};
    setEditingId(section.id);
    setSectionKey(section.sectionKey);
    setType(section.type);
    setEyebrow(String(value.eyebrow || ""));
    setTitle(String(value.title || ""));
    setDescription(String(value.description || ""));
    setImageUrl(String(value.imageUrl || ""));
    setAltText(String(value.altText || ""));
    setCtaLabel(String(value.ctaLabel || ""));
    setCtaUrl(String(value.ctaUrl || ""));
    setSortOrder(String(section.sortOrder));
    setPublished(section.published);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function resetSection() {
    setEditingId(""); setSectionKey(""); setType("hero"); setEyebrow("");
    setTitle(""); setDescription(""); setImageUrl(""); setAltText("");
    setCtaLabel(""); setCtaUrl(""); setSortOrder("0"); setPublished(true);
  }
  async function saveSection(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const payload = {
        ...(editingId ? {} : { pageKey }),
        sectionKey: sectionKey.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
        type, content, sortOrder: Number(sortOrder), published,
      };
      await requestJson(editingId ? "/api/admin/page-sections/" + editingId : "/api/admin/page-sections", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      resetSection(); await loadSections(); setMessage("Page section saved.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to save section."); }
    finally { setBusy(false); }
  }
  async function togglePublished(section: Section) {
    try {
      await requestJson("/api/admin/page-sections/" + section.id, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !section.published }),
      });
      await loadSections();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to update section."); }
  }
  async function moveSection(section: Section, delta: number) {
    const next = Math.max(0, section.sortOrder + delta);
    try {
      await requestJson("/api/admin/page-sections/" + section.id, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: next }),
      });
      await loadSections();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to reorder section."); }
  }
  async function deleteSection(section: Section) {
    if (!window.confirm("Delete the section '" + section.sectionKey + "'?")) return;
    try {
      await requestJson("/api/admin/page-sections/" + section.id, { method: "DELETE" });
      await loadSections(); if (editingId === section.id) resetSection();
      setMessage("Section deleted.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to delete section."); }
  }
  async function saveAsset(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const payload = {
        filename: assetName.trim(), url: assetUrl.trim(), altText: assetAlt.trim(),
        folder: assetFolder.trim() || "general", mimeType: assetMime,
      };
      await requestJson(editingAssetId ? "/api/admin/media-assets/" + editingAssetId : "/api/admin/media-assets", {
        method: editingAssetId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      setAssetUrl(""); setAssetName(""); setAssetAlt(""); setAssetFolder("general"); setEditingAssetId("");
      await loadAssets(); setMessage("Media asset saved.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to save media asset."); }
    finally { setBusy(false); }
  }
  function editAsset(asset: Asset) {
    setEditingAssetId(asset.id); setAssetUrl(asset.url); setAssetName(asset.filename);
    setAssetAlt(asset.altText); setAssetFolder(asset.folder); setAssetMime(asset.mimeType);
    setTab("media"); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function deleteAsset(asset: Asset) {
    if (!window.confirm("Remove '" + asset.filename + "' from the media library?")) return;
    try { await requestJson("/api/admin/media-assets/" + asset.id, { method: "DELETE" }); await loadAssets(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Unable to remove asset."); }
  }

  return <main className="site-shell dhc-site" style={{ minHeight: "100vh", padding: "clamp(22px, 4vw, 52px)", color: "#f4f0e9" }}>
    <header style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
      <div><p className="eyebrow">Dream House Cinemas · CMS</p><h1 className="serif" style={{ fontSize: 42 }}>Page <em>Studio</em></h1>
        <p style={{ color: "#aaa" }}>Manage structured page sections and reusable media assets.</p></div>
      <a className="button-line" href="/admin">Dashboard</a>
    </header>
    <nav style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "25px 0" }}>
      <button style={tab === "builder" ? goldButton : lineButton} onClick={() => setTab("builder")}>Page Builder</button>
      <button style={tab === "media" ? goldButton : lineButton} onClick={() => setTab("media")}>Media Library</button>
    </nav>
    {message && <p role="status" style={{ padding: 12, border: "1px solid #c7a46a", marginBottom: 18 }}>{message}</p>}
    {tab === "builder" && <>
      <section style={panel}>
        <label>Choose page<select style={fieldStyle} value={pageKey} onChange={(event) => { resetSection(); setPageKey(event.target.value); }}>
          {pages.map((page) => <option key={page} value={page}>{page[0].toUpperCase() + page.slice(1)}</option>)}
        </select></label>
      </section>
      <section style={panel}>
        <h2 className="serif" style={{ fontSize: 28 }}>{editingId ? "Edit section" : "Add page section"}</h2>
        <p style={{ color: "#aaa", lineHeight: 1.7 }}>Build hero, text, image, gallery, video, CTA or split-content sections. Content is stored as structured JSON and can be consumed by page templates.</p>
        <form onSubmit={saveSection} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
          <label>Section key<input style={fieldStyle} value={sectionKey} onChange={(e) => setSectionKey(e.target.value)} placeholder="main-hero" required /></label>
          <label>Section type<select style={fieldStyle} value={type} onChange={(e) => setType(e.target.value)}>{types.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Eyebrow<input style={fieldStyle} value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} /></label>
          <label>Heading<input style={fieldStyle} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label style={{ gridColumn: "1 / -1" }}>Description<textarea style={fieldStyle} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
          <label>Image / poster URL<input style={fieldStyle} type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." /></label>
          <label>Image alt text<input style={fieldStyle} value={altText} onChange={(e) => setAltText(e.target.value)} /></label>
          <label>CTA label<input style={fieldStyle} value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} /></label>
          <label>CTA destination<input style={fieldStyle} value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} placeholder="/contact" /></label>
          <label>Display order<input style={fieldStyle} type="number" min="0" max="10000" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} required /></label>
          <label style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 26 }}><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} /> Published</label>
          <div style={{ gridColumn: "1 / -1", display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button style={goldButton} disabled={busy}>{busy ? "Saving…" : editingId ? "Save section" : "Add section"}</button>
            {editingId && <button type="button" style={lineButton} onClick={resetSection}>Cancel edit</button>}
          </div>
        </form>
        {imageUrl && <div style={{ marginTop: 16 }}><img src={imageUrl} alt={altText} style={{ maxWidth: 260, maxHeight: 150, objectFit: "cover" }} /></div>}
      </section>
      <section style={panel}>
        <h2 className="serif" style={{ fontSize: 28 }}>Sections · {pageKey}</h2>
        {sections.length === 0 ? <p style={{ color: "#aaa" }}>No sections added for this page yet.</p> : sections.map((section) => <article key={section.id} style={{ padding: "15px 0", borderBottom: "1px solid #38332c", display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div><strong>{String(section.content.title || section.sectionKey)}</strong><p style={{ color: "#aaa", marginTop: 5 }}>{section.type} · Order {section.sortOrder} · {section.published ? "Published" : "Draft"}</p></div>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", alignItems: "center" }}>
            <button style={lineButton} onClick={() => moveSection(section, -1)} aria-label="Move section earlier">↑</button>
            <button style={lineButton} onClick={() => moveSection(section, 1)} aria-label="Move section later">↓</button>
            <button style={lineButton} onClick={() => togglePublished(section)}>{section.published ? "Unpublish" : "Publish"}</button>
            <button style={lineButton} onClick={() => startEdit(section)}>Edit</button>
            <button style={lineButton} onClick={() => deleteSection(section)}>Delete</button>
          </div>
        </article>)}
      </section>
    </>}
    {tab === "media" && <>
      <section style={panel}>
        <h2 className="serif" style={{ fontSize: 28 }}>{editingAssetId ? "Update media asset" : "Add media by URL"}</h2>
        <p style={{ color: "#aaa", lineHeight: 1.7 }}>Register externally hosted image assets for reuse in page sections. Direct file upload will be enabled when persistent object storage credentials are configured for this Vercel project.</p>
        <form onSubmit={saveAsset} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
          <label>Asset name<input style={fieldStyle} value={assetName} onChange={(e) => setAssetName(e.target.value)} required /></label>
          <label>Asset URL<input style={fieldStyle} type="url" value={assetUrl} onChange={(e) => setAssetUrl(e.target.value)} required placeholder="https://..." /></label>
          <label>Folder<input style={fieldStyle} value={assetFolder} onChange={(e) => setAssetFolder(e.target.value)} /></label>
          <label>Media type<select style={fieldStyle} value={assetMime} onChange={(e) => setAssetMime(e.target.value)}><option value="image/jpeg">JPEG image</option><option value="image/png">PNG image</option><option value="image/webp">WebP image</option><option value="image/avif">AVIF image</option><option value="image/svg+xml">SVG image</option></select></label>
          <label style={{ gridColumn: "1 / -1" }}>Alt text<input style={fieldStyle} value={assetAlt} onChange={(e) => setAssetAlt(e.target.value)} /></label>
          <div style={{ gridColumn: "1 / -1", display: "flex", gap: 10 }}><button style={goldButton} disabled={busy}>{busy ? "Saving…" : editingAssetId ? "Update asset" : "Add to library"}</button>
            {editingAssetId && <button type="button" style={lineButton} onClick={() => { setEditingAssetId(""); setAssetUrl(""); setAssetName(""); setAssetAlt(""); }}>Cancel</button>}</div>
        </form>
      </section>
      <section style={panel}>
        <h2 className="serif" style={{ fontSize: 28 }}>Media library · {assets.length} assets</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))", gap: 14 }}>
          {assets.map((asset) => <article key={asset.id} style={{ border: "1px solid #40392f", padding: 12 }}>
            <img src={asset.url} alt={asset.altText} loading="lazy" style={{ width: "100%", height: 135, objectFit: "cover", background: "#080808" }} />
            <strong style={{ display: "block", marginTop: 10, overflowWrap: "anywhere" }}>{asset.filename}</strong>
            <small style={{ color: "#aaa" }}>{asset.folder} · {asset.mimeType}</small>
            <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
              <button style={lineButton} onClick={() => { navigator.clipboard.writeText(asset.url).then(() => setMessage("Asset URL copied.")); }}>Copy URL</button>
              <button style={lineButton} onClick={() => { setImageUrl(asset.url); setAltText(asset.altText); setTab("builder"); setMessage("Media asset selected for the page section."); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Use in section</button>
              <button style={lineButton} onClick={() => editAsset(asset)}>Edit</button>
              <button style={lineButton} onClick={() => deleteAsset(asset)}>Delete</button>
            </div>
          </article>)}
        </div>
        {assets.length === 0 && <p style={{ color: "#aaa" }}>No media assets have been added yet.</p>}
      </section>
    </>}
  </main>;
}
