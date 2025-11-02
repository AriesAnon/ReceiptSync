<script setup>
import { ref, onMounted } from "vue"

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY
const DISCOVERY_DOC = "https://sheets.googleapis.com/$discovery/rest?version=v4"
const SCOPES = "https://www.googleapis.com/auth/spreadsheets"

const isSignedIn = ref(false);
const content = ref("Loading...");
let tokenClient = null;
let gapiInited = false;
let gisInited = false;

/** Load external Google scripts dynamically */
function loadScript(src, onload) {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  script.defer = true;
  if (onload) script.onload = onload;
  document.body.appendChild(script);
}

/** Called when `api.js` finishes loading */
function gapiLoaded() {
  window.gapi.load("client", initializeGapiClient);
}

/** Initialize the GAPI client */
async function initializeGapiClient() {
  await window.gapi.client.init({
    apiKey: API_KEY,
    discoveryDocs: [DISCOVERY_DOC],
  });
  gapiInited = true;
  maybeEnableButtons();
}

/** Called when `gsi/client` finishes loading */
function gisLoaded() {
  tokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPES,
    callback: "", // defined later
  });
  gisInited = true;
  maybeEnableButtons();
}

/** Enables the authorize button once both libs are ready */
function maybeEnableButtons() {
  if (gapiInited && gisInited) {
    content.value = "Ready to authorize.";
  }
}

/** Handle user authorization */
async function handleAuthClick() {
  tokenClient.callback = async (resp) => {
    if (resp.error !== undefined) {
      console.error(resp);
      return;
    }
    isSignedIn.value = true;
    await listMajors();
  };

  if (window.gapi.client.getToken() === null) {
    tokenClient.requestAccessToken({ prompt: "consent" });
  } else {
    tokenClient.requestAccessToken({ prompt: "" });
  }
}

/** Handle sign-out */
function handleSignoutClick() {
  const token = window.gapi.client.getToken();
  if (token !== null) {
    window.google.accounts.oauth2.revoke(token.access_token);
    window.gapi.client.setToken("");
    isSignedIn.value = false;
    content.value = "";
  }
}

/** Example: Read a spreadsheet */
async function listMajors() {
  try {
    const response = await window.gapi.client.sheets.spreadsheets.values.get({
      spreadsheetId: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
      range: "Class Data!A2:E",
    });

    const range = response.result;
    if (!range?.values?.length) {
      content.value = "No values found.";
      return;
    }

    const output = range.values.reduce(
      (str, row) => `${str}${row[0]}, ${row[4]}\n`,
      "Name, Major:\n"
    );
    content.value = output;
  } catch (err) {
    content.value = err.message;
  }
}

onMounted(() => {
  loadScript("https://apis.google.com/js/api.js", gapiLoaded);
  loadScript("https://accounts.google.com/gsi/client", gisLoaded);
});
</script>

<template>
  <div class="p-4">
    <h1 class="text-xl font-bold mb-2">Google Sheets API Quickstart</h1>

    <div class="space-x-2 mb-4">
      <button
        v-if="!isSignedIn"
        @click="handleAuthClick"
        id="authorize_button"
        class="px-3 py-1 bg-blue-600 text-white rounded"
      >
        Authorize
      </button>

      <button
        v-if="isSignedIn"
        @click="handleSignoutClick"
        id="signout_button"
        class="px-3 py-1 bg-red-600 text-white rounded"
      >
        Sign Out
      </button>
    </div>

    <pre id="content" class="bg-gray-100 p-3 whitespace-pre-wrap">{{ content }}</pre>
  </div>
</template>
