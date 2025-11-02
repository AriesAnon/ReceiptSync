import { ref } from 'vue'

const isSignedIn = ref(false)
const tokenClient = ref(null)
const gapiInited = ref(false)
const gisInited = ref(false)

export function useGoogleAuth() {
  const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID
  const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY
  const SCOPES = import.meta.env.VITE_GOOGLE_SCOPES
  const DISCOVERY_DOC = import.meta.env.VITE_GOOGLE_DISCOVERY_DOC

  /** Load Google scripts dynamically */
  function loadScript(src, onload) {
    const script = document.createElement("script")
    script.src = src
    script.async = true
    script.defer = true
    script.onload = onload
    document.body.appendChild(script)
  }

  /** Initialize GAPI client */
  async function initializeGapiClient() {
    try {
      await window.gapi.client.init({
        apiKey: API_KEY,
        discoveryDocs: [DISCOVERY_DOC],
      })
      gapiInited.value = true
      console.log("✅ GAPI initialized.")
    } catch (err) {
      console.error("❌ Failed to initialize GAPI client:", err)
      console.log("DISCOVERY_DOC used:", DISCOVERY_DOC)
    }
  }

  /** Initialize GIS client */
  function initializeGisClient() {
    console.log('scopes: ', SCOPES)
    tokenClient.value = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: '', // will be set on sign-in
    })
    gisInited.value = true
  }

  /** Sign in */
  function signIn() {
    tokenClient.value.callback = async (resp) => {
      if (resp.error) {
        console.error(resp)
        return
      }
      window.gapi.client.setToken(resp)
      localStorage.setItem('google_auth_token', 
        JSON.stringify({ access_token: resp.access_token })
      )
      isSignedIn.value = true
    }

    if (window.gapi.client.getToken() === null) {
      tokenClient.value.requestAccessToken({ prompt: 'consent' })
    } else {
      tokenClient.value.requestAccessToken({ prompt: '' })
    }
  }

  /** Sign out */
  function signOut() {
    const token = window.gapi.client.getToken()
    if (token) {
      window.google.accounts.oauth2.revoke(token.access_token)
      window.gapi.client.setToken('')
      localStorage.removeItem("google_auth_token")
    }
    isSignedIn.value = false
  }

  function restoreSession() {
    const savedToken = localStorage.getItem("google_auth_token");
    if (savedToken) {
      try {
        const parsedToken = JSON.parse(savedToken);
        window.gapi.client.setToken(parsedToken);
        isSignedIn.value = true;
      } catch (err) {
        console.warn("Failed to restore token:", err);
        localStorage.removeItem("google_auth_token");
      }
    }
  }

  return {
    isSignedIn,
    loadScript,
    initializeGapiClient,
    initializeGisClient,
    signIn,
    signOut,
    restoreSession,
  }
}
