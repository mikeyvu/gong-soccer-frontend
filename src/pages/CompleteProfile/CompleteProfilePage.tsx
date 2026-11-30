import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Camera } from "lucide-react";
import { AuthScreen, Button, Field, FormMessage } from "@/ui";
import { completeProfile } from "@/services/profileService";
import { useAuth } from "@/context/AuthContext";
import { homePath } from "@/lib/routes";

export default function CompleteProfilePage() {
  const navigate = useNavigate();
  const { auth, setProfileComplete } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [form, setForm] = useState({ fullName: "", dateOfBirth: "", phone: "" });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName.trim()) {
      setError("Full name is required.");
      return;
    }
    setLoading(true);
    try {
      const user = await completeProfile(
        { fullName: form.fullName, phone: form.phone, dateOfBirth: form.dateOfBirth },
        avatar ?? undefined
      );
      setProfileComplete(user);
      // Next: the team's dashboard, or team setup for a new user with no team
      navigate(homePath({ hasProfile: true, workspace: auth.workspace }));
    } catch {
      setError("Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen title="Complete your profile" intro="This helps your captain and teammates recognise you.">
      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label={avatarPreview ? "Change profile photo" : "Upload profile photo"}
            className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-input bg-card text-muted-foreground transition-colors hover:border-pitch hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {avatarPreview ? (
              <img src={avatarPreview} alt="" className="size-full object-cover" />
            ) : (
              <Camera aria-hidden="true" className="size-7" />
            )}
          </button>
          <div className="text-sm">
            <p className="m-0 font-semibold">Profile photo</p>
            <p className="m-0 text-muted-foreground">{avatarPreview ? "Tap to change it" : "Optional. Tap to add one"}</p>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
        </div>

        <Field
          label="Full name"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="Your full name"
          value={form.fullName}
          onChange={handleChange}
          required
        />
        <Field label="Date of birth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} />
        <Field
          label="Phone number"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="Optional"
          value={form.phone}
          onChange={handleChange}
        />
        {error && <FormMessage>{error}</FormMessage>}
        <Button type="submit" disabled={loading} className="mt-auto w-full">
          {loading ? "Saving…" : "Save and continue"}
        </Button>
      </form>
    </AuthScreen>
  );
}
