import { useEffect, useState } from "react";
import { ImagePlus, Pencil, Trash2, X } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import { getNotebooks } from "../../data/dataUtils";
import { DEFAULT_PROFILE, getProfile, PROFILE_AVATARS, saveProfile } from "../../data/profile";

function ProfileSection() {
  const { session, logout } = useAuth();
  const [profile, setProfile] = useState(getProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.displayName);
  const [draftAvatar, setDraftAvatar] = useState(profile.avatar);
  const [draftAvatarImage, setDraftAvatarImage] = useState(profile.avatarImage);
  const [draftAbout, setDraftAbout] = useState(profile.about);
  const [preferences, setPreferences] = useState(profile.preferences);
  const [error, setError] = useState("");
  const notebooks = getNotebooks();

  useEffect(() => {
    if (!isEditing) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsEditing(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isEditing]);

  const openEditor = () => {
    setDraftName(profile.displayName);
    setDraftAvatar(profile.avatar);
    setDraftAvatarImage(profile.avatarImage);
    setDraftAbout(profile.about);
    setPreferences(profile.preferences);
    setError("");
    setIsEditing(true);
  };

  const saveChanges = (event) => {
    event.preventDefault();
    if (!draftName.trim()) {
      setError("Enter a name for your profile.");
      return;
    }
    try {
      setProfile(saveProfile({
        displayName: draftName,
        avatar: draftAvatar,
        avatarImage: draftAvatarImage,
        about: draftAbout,
        preferences,
      }));
      setIsEditing(false);
      setError("");
      window.dispatchEvent(new Event("papernotes-profile-updated"));
    } catch (saveError) {
      console.error("Could not save profile.", saveError);
      setError("Could not save your profile. Please try again.");
    }
  };

  const readProfileImage = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file for your profile photo.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Choose an image smaller than 10 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => setError("Could not read that image. Please try another one.");
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => setError("That image could not be opened.");
      image.onload = () => {
        const scale = Math.min(1, 512 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          setError("Could not prepare that image. Please try another one.");
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        setDraftAvatarImage(canvas.toDataURL("image/webp", 0.82));
        setError("");
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const selectedAvatar = PROFILE_AVATARS.find((avatar) => avatar.id === profile.avatar);
  const avatarContent = selectedAvatar?.value || profile.displayName.charAt(0).toUpperCase() || DEFAULT_PROFILE.displayName.charAt(0);

  return (
    <>
      <button type="button" className="profile-card" onClick={openEditor}>
        <span className={`profile-avatar ${profile.avatar === "initial" ? "profile-avatar-initial" : ""}`} aria-hidden="true">
          {profile.avatarImage ? <img src={profile.avatarImage} alt="" /> : avatarContent}
        </span>
        <span className="profile-copy">
          <strong>{profile.displayName}</strong>
          <span>{profile.about || "Personal space"}</span>
        </span>
        <Pencil className="profile-edit-icon" size={15} aria-hidden="true" />
      </button>

      {isEditing && (
        <div
          className="profile-editor-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsEditing(false);
          }}
        >
          <form
            className="profile-editor"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-editor-title"
            onSubmit={saveChanges}
          >
            <div className="profile-editor-heading">
              <div>
                <span className="small-label">YOUR SPACE</span>
                <h2 id="profile-editor-title">Edit profile</h2>
              </div>
              <button type="button" className="profile-editor-close" aria-label="Close profile editor" onClick={() => setIsEditing(false)}>
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <label className="profile-name-label" htmlFor="profile-display-name">Display name</label>
            <input
              id="profile-display-name"
              className="profile-name-input"
              autoFocus
              maxLength={32}
              value={draftName}
              onChange={(event) => setDraftName(event.target.value)}
            />

            <div className="profile-photo-setting">
              <span className="profile-setting-label">Profile photo</span>
              <div className="profile-photo-row">
                <span className="profile-photo-preview" aria-hidden="true">
                  {draftAvatarImage
                    ? <img src={draftAvatarImage} alt="" />
                    : PROFILE_AVATARS.find((avatar) => avatar.id === draftAvatar)?.value || draftName.trim().charAt(0).toUpperCase() || "S"}
                </span>
                <label className="profile-upload-button">
                  <ImagePlus size={16} aria-hidden="true" />
                  <span>Upload photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) => {
                      readProfileImage(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                </label>
                {draftAvatarImage && (
                  <button
                    type="button"
                    className="profile-remove-photo"
                    onClick={() => setDraftAvatarImage("")}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>

            {session?.email && (
              <div className="profile-account-info">
                <span>Signed in as</span>
                <strong>{session.email}</strong>
                <button type="button" className="profile-signout-button" onClick={logout}>
                  Sign out
                </button>
              </div>
            )}

            <fieldset className="profile-avatar-picker">
              <legend>Choose an avatar</legend>
              <div className="profile-avatar-options">
                {PROFILE_AVATARS.map((avatar) => (
                  <button
                    key={avatar.id}
                    type="button"
                    className={`profile-avatar-option ${draftAvatar === avatar.id ? "selected" : ""}`}
                    aria-label={avatar.label}
                    aria-pressed={draftAvatar === avatar.id}
                    onClick={() => setDraftAvatar(avatar.id)}
                  >
                    {avatar.value || draftName.trim().charAt(0).toUpperCase() || "S"}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="profile-name-label" htmlFor="profile-about">About</label>
            <textarea
              id="profile-about"
              className="profile-about-input"
              maxLength={100}
              rows={2}
              value={draftAbout}
              placeholder="A little note about your space"
              onChange={(event) => setDraftAbout(event.target.value)}
            />

            <div className="profile-preferences">
              <span className="profile-preferences-heading">Writing preferences</span>
              <label className="profile-name-label" htmlFor="profile-default-notebook">Default notebook for new notes</label>
              <select
                id="profile-default-notebook"
                className="profile-preference-select"
                value={preferences.defaultNotebookId}
                onChange={(event) => setPreferences((current) => ({ ...current, defaultNotebookId: event.target.value }))}
              >
                <option value="">Use the usual default</option>
                {notebooks.map((notebook) => (
                  <option key={notebook.id} value={String(notebook.id)}>{notebook.name}</option>
                ))}
              </select>

              <label className="profile-name-label" htmlFor="profile-editor-font">Editor font</label>
              <select
                id="profile-editor-font"
                className="profile-preference-select"
                value={preferences.editorFont}
                onChange={(event) => setPreferences((current) => ({ ...current, editorFont: event.target.value }))}
              >
                <option value="clean">Clean</option>
                <option value="handwritten">Handwritten</option>
                <option value="classic">Classic</option>
              </select>

              <label className="profile-name-label" htmlFor="profile-reminder-time">Preferred reminder time</label>
              <input
                id="profile-reminder-time"
                className="profile-preference-time"
                type="time"
                value={preferences.reminderTime}
                onChange={(event) => setPreferences((current) => ({ ...current, reminderTime: event.target.value }))}
              />
              <p className="profile-preference-hint">Saved as your preferred time for daily writing reminders.</p>
            </div>

            {error && <p className="profile-editor-error" role="alert">{error}</p>}
            <div className="profile-editor-actions">
              <button type="button" className="profile-cancel-button" onClick={() => setIsEditing(false)}>Cancel</button>
              <button type="submit" className="profile-save-button">Save profile</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export default ProfileSection;
