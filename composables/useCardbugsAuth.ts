// Cardbugs SSO & Auth Composable
export interface CardbugsUser {
  id: string;
  discordId: string;
  discordUsername: string;
  discordGlobalName: string | null;
  discordAvatarHash: string | null;
  twitchId: string | null;
  twitchUsername: string | null;
  twitchPicture: string | null;
  banned: boolean;
  displayName: string;
}

export function useCardbugsAuth() {
  const config = useRuntimeConfig();
  const apiBase = (config.public?.cardbugsApiUrl as string) || 'https://mascot.mounthoodsoftware.club';

  const token = useState<string | null>('cardbugs_auth_token', () => null);
  const user = useState<CardbugsUser | null>('cardbugs_auth_user', () => null);
  const loading = useState<boolean>('cardbugs_auth_loading', () => false);

  const isAuthenticated = computed(() => !!token.value && !!user.value);

  // Initialize from hash fragment or localStorage
  if (import.meta.client) {
    if (window.location.hash) {
      const hashParams = new URLSearchParams(window.location.hash.slice(1));
      const hashToken = hashParams.get('token');
      if (hashToken) {
        token.value = hashToken;
        localStorage.setItem('auth_token', hashToken);
        history.replaceState(null, '', window.location.pathname + window.location.search);
        fetchUser();
      }
    }
    if (!token.value) {
      const saved = localStorage.getItem('auth_token');
      if (saved) {
        token.value = saved;
      }
    }
  }

  async function fetchUser(): Promise<CardbugsUser | null> {
    if (!token.value) {
      user.value = null;
      return null;
    }
    loading.value = true;
    try {
      const data = await $fetch<CardbugsUser>(`${apiBase}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token.value}`
        }
      });
      user.value = data;
      return data;
    } catch (e) {
      console.error('Failed to fetch user, logging out', e);
      logout();
      return null;
    } finally {
      loading.value = false;
    }
  }

  function getSsoUrl(redirectPath?: string): string {
    if (!import.meta.client) return `${apiBase}/auth/sso`;
    const targetPath = redirectPath || window.location.pathname;
    const redirectUri = window.location.origin + targetPath;
    return `${apiBase}/auth/sso?redirect_uri=${encodeURIComponent(redirectUri)}`;
  }

  function login(redirectPath?: string) {
    if (!import.meta.client) return;
    window.location.href = getSsoUrl(redirectPath);
  }

  function getTwitchLoginUrl(redirectPath?: string): string {
    if (!import.meta.client) return `${apiBase}/auth/twitch/login`;
    const targetPath = redirectPath || window.location.pathname;
    const redirectUri = window.location.origin + targetPath;
    const tokenParam = token.value ? `&token=${encodeURIComponent(token.value)}` : '';
    return `${apiBase}/auth/twitch/login?redirect_uri=${encodeURIComponent(redirectUri)}${tokenParam}`;
  }

  function linkTwitch(redirectPath?: string) {
    if (!import.meta.client) return;
    window.location.href = getTwitchLoginUrl(redirectPath);
  }

  function logout() {
    token.value = null;
    user.value = null;
    if (import.meta.client) {
      localStorage.removeItem('auth_token');
    }
  }

  async function syncDiscord() {
    if (!token.value) return;
    try {
      await $fetch(`${apiBase}/auth/discord/sync`, {
        headers: {
          Authorization: `Bearer ${token.value}`
        }
      });
      await fetchUser();
    } catch (e) {
      console.error('Failed to sync discord/twitch', e);
    }
  }

  async function syncTwitch() {
    if (!token.value) return;
    try {
      await $fetch(`${apiBase}/auth/twitch/sync`, {
        headers: {
          Authorization: `Bearer ${token.value}`
        }
      });
      await fetchUser();
    } catch (e) {
      console.error('Failed to sync twitch, falling back to discord sync', e);
      await syncDiscord();
    }
  }

  return {
    apiBase,
    token,
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    getSsoUrl,
    getTwitchLoginUrl,
    linkTwitch,
    fetchUser,
    syncDiscord,
    syncTwitch
  };
}
