const PROFILE_KEY = "papernotes-profile";

export const DEFAULT_PROFILE = {
  displayName: "My Journal",
  avatar: "initial",
  avatarImage: "",
  about: "Personal space",
  preferences: {
    defaultNotebookId: "",
    editorFont: "clean",
    reminderTime: "20:00",
  },
};

export const EDITOR_FONTS = [
  { id: "clean", label: "Clean", stack: '"DM Sans", sans-serif' },
  { id: "handwritten", label: "Handwritten", stack: '"Caveat", cursive' },
  { id: "classic", label: "Classic", stack: 'Georgia, "Times New Roman", serif' },
];

export const PROFILE_AVATARS = [
  { id: "initial", label: "Initial", value: null },
  { id: "leaf", label: "Leaf", value: "🌿" },
  { id: "flower", label: "Flower", value: "🌼" },
  { id: "notebook", label: "Notebook", value: "📓" },
  { id: "cloud", label: "Cloud", value: "☁️" },
  { id: "sparkle", label: "Sparkle", value: "✨" },
];

export const getProfile = () => {
  try {
    const savedProfile = JSON.parse(localStorage.getItem(PROFILE_KEY));
    if (!savedProfile || typeof savedProfile !== "object") return DEFAULT_PROFILE;

    return {
      displayName:
        typeof savedProfile.displayName === "string" && savedProfile.displayName.trim()
          ? savedProfile.displayName.trim()
          : DEFAULT_PROFILE.displayName,
      avatar: PROFILE_AVATARS.some((avatar) => avatar.id === savedProfile.avatar)
        ? savedProfile.avatar
        : DEFAULT_PROFILE.avatar,
      avatarImage:
        typeof savedProfile.avatarImage === "string" && savedProfile.avatarImage.startsWith("data:image/")
          ? savedProfile.avatarImage
          : "",
      about:
        typeof savedProfile.about === "string"
          ? savedProfile.about.slice(0, 100)
          : DEFAULT_PROFILE.about,
      preferences: {
        defaultNotebookId:
          typeof savedProfile.preferences?.defaultNotebookId === "string"
            ? savedProfile.preferences.defaultNotebookId
            : "",
        editorFont: EDITOR_FONTS.some((font) => font.id === savedProfile.preferences?.editorFont)
          ? savedProfile.preferences.editorFont
          : DEFAULT_PROFILE.preferences.editorFont,
        reminderTime: /^\d{2}:\d{2}$/.test(savedProfile.preferences?.reminderTime)
          ? savedProfile.preferences.reminderTime
          : DEFAULT_PROFILE.preferences.reminderTime,
      },
    };
  } catch {
    return DEFAULT_PROFILE;
  }
};

export const saveProfile = (profile) => {
  const nextProfile = {
    displayName: profile.displayName.trim(),
    avatar: profile.avatar,
    avatarImage: profile.avatarImage || "",
    about: profile.about.trim().slice(0, 100),
    preferences: {
      ...DEFAULT_PROFILE.preferences,
      ...(profile.preferences || {}),
    },
  };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
  return nextProfile;
};
