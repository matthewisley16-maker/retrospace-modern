import { api } from "@/convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useQuery } from "convex/react";

export type SessionProfile = {
  _id: string;
  handle: string;
  displayName: string;
  headline: string;
  moodEmoticon?: string;
  bio: string;
  scene: string;
  accent: string;
  songTitle: string;
  songArtist: string;
  avatarUrl?: string;
  bannerUrl?: string;
  location?: string;
  age?: number;
  gender?: string;
  whoIdLikeToMeet?: string;
  interests?: string;
  favoriteMusic?: string;
  favoriteMovies?: string;
  favoriteTv?: string;
  favoriteBooks?: string;
  heroes?: string;
  themeId?: string;
  themeCss?: string;
  profileViews: number;
  createdAt: number;
  lastActiveAt: number;
  isDemo: boolean;
  privacy: {
    profilePublic: boolean;
    showOnlineStatus: boolean;
    allowComments: boolean;
    commentsFriendsOnly: boolean;
    allowFriendRequests: boolean;
    showTop8: boolean;
    showTestimonials: boolean;
    showFavoriteThings: boolean;
  };
  settings: unknown;
};

export function useSession() {
  const { isLoading: authLoading, isAuthenticated } = useConvexAuth();
  const profileRaw = useQuery(api.profiles.current);
  const badges = useQuery(api.interactions.badges);
  // the server owns the admin list; the browser only reads its own verdict.
  // Skipped while signed out: there is no verdict to ask for yet.
  const whoAmI = useQuery(api.admin.whoAmI, isAuthenticated ? {} : "skip");
  const { signIn, signOut } = useAuthActions();

  return {
    isLoading: authLoading || profileRaw === undefined,
    isAuthenticated,
    profile: (profileRaw ?? null) as SessionProfile | null,
    badges: badges ?? { notifications: 0, messages: 0, friendRequests: 0 },
    isAdmin: Boolean(whoAmI?.isAdmin),
    adminEmail: whoAmI?.email ?? null,
    /** the account's saved GLOBAL website theme, or null when none was saved */
    siteTheme: (profileRaw as { siteTheme?: string } | null | undefined)?.siteTheme ?? null,
    signIn,
    signOut,
  };
}

export function useSignedInProfile() {
  const session = useSession();
  return session.profile;
}
