// ============================================================
// ImagePicker — "choose an image" button + thumbnail used in the
// admin. The photo is shrunk in your browser, uploaded to the image
// store, and `onChange` receives the short URL to save in the form.
// ============================================================
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { uploadImage, resolveMedia } from "../../lib/media.js";

export default function ImagePicker({ value, onChange, onMessage }) {
  const { token, logout } = useAdminAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  return (
    <div className="flex items-center gap-4">
      {value && <img src={resolveMedia(value)} alt="" className="h-14 w-24 rounded-[8px] object-cover object-top" style={{ border: "1px solid var(--line)" }} />}
      <input
        type="file"
        accept="image/*"
        disabled={busy}
        className="text-[0.85rem]"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setBusy(true);
          try {
            onChange(await uploadImage(token, file));
            onMessage?.("Image uploaded — click Save changes");
          } catch (err) {
            if (err.message === "SESSION_EXPIRED") { logout(); navigate("/admin/login"); return; }
            onMessage?.(err.message);
          } finally {
            setBusy(false);
          }
        }}
      />
      {busy && <span className="text-[0.8rem]" style={{ color: "var(--muted)" }}>Uploading…</span>}
      {value && !busy && (
        <button type="button" onClick={() => onChange("")} className="text-[0.76rem]" style={{ color: "var(--phase)" }}>Remove image</button>
      )}
    </div>
  );
}
