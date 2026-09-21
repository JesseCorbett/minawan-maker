<script setup lang="ts">
import { useCardbugsAuth } from "~/composables/useCardbugsAuth";

definePageMeta({
  middleware: 'no-auth',
  layout: 'purple'
})

const auth = useCardbugsAuth();
const router = useRouter();
const route = useRoute();
const error = ref<string>();

const redirectPath = computed(() => (route.query.redirect as string) || '/');
const ssoUrl = computed(() => auth.getSsoUrl(redirectPath.value));

onMounted(async () => {
  if (auth.token.value) {
    const user = await auth.fetchUser();
    if (user) {
      await router.replace(redirectPath.value);
    }
  }
});

function loginDiscord() {
  auth.login(redirectPath.value);
}
</script>

<template>
  <div>
    <Title>Login</Title>
    <h1>Login</h1>
    <p>
      Logging in allows you to upload your minasona to the Minawan Gallery and update your details for the Minawan Community API,
      which is used by projects like the Minasona Twitch extension.
      <br/>
      <br/>
      We only access your Discord ID to log you in and if you have linked your Twitch account to Discord we will automatically import your Twitch username for the API. We do not have access to any other type of information.
    </p>
    <a :href="ssoUrl" class="discord-button" @click="loginDiscord">
      <img src="~/assets/discord.svg" alt="Discord logo" width="28" height="28"/>
      <span>Login with Discord</span>
    </a>
    <p v-if="error">{{ error }}</p>
  </div>
</template>

<style scoped>
button, .discord-button {
  cursor: pointer;
  background-color: #5865F2;
  border-radius: 4px;
  color: white;
  font-weight: 700;
  font-size: 22px;
  padding: 12px 42px;
  border: 2px solid #444ebc;
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: center;
  user-select: none;
  margin: 64px auto 0;
  text-decoration: none;
  width: fit-content;
  box-sizing: border-box;
}

p {
  margin: 16px 0;
  font-size: 16px;
  font-family: sans-serif;
  background: var(--yellow);
  border-radius: 16px;
  border: 4px solid var(--pink);
  max-width: 600px;
  padding: 16px;
}
</style>
