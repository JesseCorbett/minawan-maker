// middleware/no-auth.ts
import { useCardbugsAuth } from "~/composables/useCardbugsAuth";

export default defineNuxtRouteMiddleware(async (to, from) => {
  const auth = useCardbugsAuth();
  if (auth.token.value) {
    return navigateTo({ path: '/' });
  }
});
