import { setGlobalOptions } from "firebase-functions";
import { initializeApp } from "firebase-admin/app";

initializeApp();

setGlobalOptions({maxInstances: 1, concurrency: 1, timeoutSeconds: 120});

export * from './updateJsonCatalog';
export * from './moderation';
export * from './admin';
export * from './twitch';
