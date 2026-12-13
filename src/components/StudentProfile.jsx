"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "./AuthProvider";
export default function StudentProfile() {
  const auth = useAuth();
  const [name, setName] = useState(""),
    [avatar, setAvatar] = useState(""),
    [currentPassword, setCurrent] = useState(""),
    [newPassword, setNew] = useState(""),
    [confirm, setConfirm] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    setName(auth.user?.name || "");
    setAvatar(auth.user?.avatar || "");
  }, [auth.user?._id, auth.user?.name, auth.user?.avatar]);
  async function photo(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 250000
    ) {
      setMessage("Choose a JPEG, PNG or WebP photo under 250 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatar(String(reader.result));
    reader.onerror = () => setMessage("Could not read photo");
    reader.readAsDataURL(file);
  }
  async function save(e) {
    e.preventDefault();
    if (newPassword !== confirm) {
      setMessage("Passwords do not match");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/laundry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "profile",
          name,
          avatar,
          currentPassword,
          newPassword,
        }),
      });
      const j = await r.json();
      if (!r.ok || !j.success) throw Error(j.message);
      await auth.refresh();
      setCurrent("");
      setNew("");
      setConfirm("");
      setMessage("Profile saved successfully.");
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="lm-wrap lm-portal">
      {auth.status === "loading" ? (
        <p>Checking account…</p>
      ) : auth.status === "error" ? (
        <button onClick={auth.refresh}>Retry session</button>
      ) : !auth.user ? (
        <Link href="/login" className="lm-btn">
          Sign in to edit your profile
        </Link>
      ) : (
        <form className="lm-card lm-form lm-profile-form" onSubmit={save}>
          <span className="lm-eyebrow">ACCOUNT SETTINGS</span>
          <h1>Edit profile</h1>
          <div className="lm-avatar lm-avatar-large">
            {avatar ? (
              <img src={avatar} alt="Profile preview" />
            ) : (
              name.slice(0, 2).toUpperCase()
            )}
          </div>
          <label>
            Profile photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={photo}
            />
          </label>
          <button
            type="button"
            className="lm-textlink"
            onClick={() => setAvatar("")}
          >
            Remove photo
          </button>
          <label>
            Full name
            <input
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Email (read only)
            <input value={auth.user.email} readOnly />
          </label>
          <h2>Change password (optional)</h2>
          <label>
            Current password
            <input
              type="password"
              autoComplete="current-password"
              required={!!newPassword}
              maxLength={128}
              value={currentPassword}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </label>
          <label>
            New password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              value={newPassword}
              onChange={(e) => setNew(e.target.value)}
            />
          </label>
          <label>
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </label>
          {message && <p role="status">{message}</p>}
          <button className="lm-btn" disabled={busy}>
            {busy ? "Saving…" : "Save changes"}
          </button>
        </form>
      )}
    </main>
  );
}
