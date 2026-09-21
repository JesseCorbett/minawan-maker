<script setup lang="ts">
import { definePageMeta } from "#imports";
import MinawanBox from "~/components/MinawanBox.vue";
import { useCardbugsAuth } from "~/composables/useCardbugsAuth";
import Fuse from "fuse.js";

const showContact = ref(false);

definePageMeta({
  layout: 'purple'
});

const { user } = useCardbugsAuth();

type Minasona = {
  id?: string;
  userId?: string;
  discordId?: string;
  twitchUsername?: string;
  avif256: string;
  original: string;
}

const {data} = await useFetch<Minasona[]>('https://storage.googleapis.com/minawan-pics.firebasestorage.app/minawan/api.json');

const userMinasona = computed(() => data.value?.find((entry: any) => 
  (user.value?.id && entry.userId === user.value.id) || 
  (user.value?.discordId && entry.discordId === user.value.discordId) ||
  (user.value?.twitchUsername && entry.twitchUsername?.toLowerCase() === user.value.twitchUsername.toLowerCase())
));
const minasonaGallery = computed(() => data.value?.filter((entry: any) => 
  entry.backfill || (
    (!user.value?.id || entry.userId !== user.value.id) &&
    (!user.value?.discordId || entry.discordId !== user.value.discordId)
  )
));

const query = ref('');

const fuse = computed(() => {
  return new Fuse(minasonaGallery.value || [], {
    keys: ['twitchUsername']
  })
});

const galleryOutput = computed(() => {
  if (!query.value) return minasonaGallery.value;
  return fuse.value.search(query.value).map(result => result.item);
})
</script>

<template>
  <Title>Minawan Gallery</Title>
  <Meta name="og:title" content="Minawan Gallery"/>
  <Meta name="og:description" content="View all the Minawan that have shared their minasona with the community and access them for your own projects"/>
  <Meta name="description" content="View all the Minawan that have shared their minasona with the community and access them for your own projects"/>
  <div style="width: 100%">
    <h1>Minawan Gallery</h1>
    <div id="links">
      <NuxtLink to="/">Make or Upload your own Minawan</NuxtLink>
      <a id="api" href="https://minawan.me/api.json" target="gallery-api">Minawan API</a>
    </div>
    <div id="search">
      <input v-model="query" autocomplete="off" placeholder="Search Minawan"/>
    </div>
    <div id="gallery">
      <MinawanBox
          v-if="userMinasona"
          :twitch-username="userMinasona.twitchUsername"
          :url="userMinasona.avif256"
          :source="userMinasona.original"/>
      <MinawanBox
          v-for="entry in galleryOutput"
          :key="entry.id || entry.avif256"
          :twitch-username="entry.twitchUsername"
          :url="entry.avif256"
          :source="entry.original"/>
    </div>
    <div id="credit">
      <div id="info" @mouseover="showContact = true">ⓘ</div>
    </div>
    <div id="contact-me" v-if="showContact">
      <div id="close" @click="showContact = false">✕</div>
      <h3>Who made this?</h3>
      <p>Hey, I'm hoopy, real name Jesse!</p>
      <p>I'm a professional software engineer and enjoy working on projects for communities and creators.</p>
      <h4>Volunteering</h4>
      <p>Community leader or creator and have a project idea? Reach out!</p>
      <p>
        When I'm on a project I work strictly in a
        professional and private manner. You're my client first and foremost.
      </p>
      <p>
        You can contact me at <span>hoopy.</span> on Discord and find my professional qualifications and contact
        information on <a href="https://jessecorbett.com/">my portfolio</a>.
      </p>
      <p>Be sure to tell me which community you come from and your project needs.</p>
      <h4>Credits</h4>
      <p>Canvas uses a modified version of the vector daavko made of Cerber's design</p>
      <p>Accessories provided by Diamondwan</p>
    </div>
  </div>
</template>

<style scoped>
#gallery {
  --minawan-box-size: 200px;
  display: grid;
  grid-template-columns: repeat(auto-fit, var(--minawan-box-size, 200px));
  gap: 32px;
  align-content: start;
  justify-content: center;
}

#links {
  display: flex;
  margin: 0 auto 16px;
  width: fit-content;
  gap: 16px;
}

#links > * {
  display: block;
  width: fit-content;
  background-color: var(--pink);
  color: white;
  font-family: sans-serif;
  font-size: 16px;
  text-decoration: none;
  padding: 4px 6px;
  border: 4px solid var(--pink);
  border-radius: 12px;
  cursor: pointer;
  user-select: none;
}

#links > *:hover {
  border-color: var(--black);
}

@media screen and (max-width: 600px) {
  #api {
    display: none;
  }
}

#search {
  display: flex;
  margin: 0 auto 32px;
  width: fit-content;
}

#search > input {
  width: 250px;
  display: block;
  font-family: sans-serif;
  font-size: 16px;
  text-decoration: none;
  padding: 8px 12px;
  border: 4px solid var(--pink);
  border-radius: 16px;
  user-select: none;
}

#search > input:focus {
  outline: none;
}

#credit {
  font-size: 10px;
  position: fixed;
  bottom: -1px;
  right: -1px;
  color: var(--cerb-dark);
  font-family: sans-serif;
  padding: 4px;
  background: var(--yellow);
  border-top-left-radius: 12px;
  border: 1px solid var(--cerb-light);
}

#credit #info {
  line-height: 32px;
  height: 28px;
  font-size: 28px;
  float: right;
  user-select: none;
  cursor: pointer;
  padding-left: 2px;
}

#contact-me {
  font-family: sans-serif;
  position: fixed;
  right: 64px;
  bottom: 96px;
  background: var(--yellow);
  padding: 16px;
  border-radius: 12px;
  border: 2px solid var(--cerb-light);
  max-width: 400px;
}

#contact-me #close {
  position: absolute;
  top: 8px;
  right: 12px;
  font-size: 16px;
  cursor: pointer;
  user-select: none;
}

#contact-me span {
  font-family: monospace;
  font-weight: 500;
  user-select: all;
  padding: 3px 5px;
  margin: -5px -2px;
  background: #7289da;
  color: white;
  border-radius: 4px;
}

#contact-me h3, #contact-me h4 {
  margin: 0;
}

#contact-me h4 {
  margin-top: 16px;
}

#contact-me p {
  margin: 0;
  padding: 4px 0;
}
</style>
