import axios from 'axios';

const TOKEN_KEY = 'worksuite_admin_token';
const REFRESH_TOKEN_KEY = 'worksuite_admin_refresh_token';
const CLIENT_ID = 'admin-console';
const CLIENT_SECRET = 'admin-console-secret'; 

export const saveToken = (token: string, refreshToken?: string) => {
  localStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
};

export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const getRefreshToken = () => {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
};

export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

export const exchangeCodeForToken = async (code: string, redirectUri: string) => {
  // Dynamically determine the realm from the URL or fallback to anunextgen
  const urlParams = new URLSearchParams(window.location.search);
  const realm = urlParams.get('realm') || "anunextgen";
  const tokenUrl = `http://localhost:8080/realms/${realm}/protocol/openid-connect/token`;

  const params = new URLSearchParams();
  params.append('grant_type', 'authorization_code');
  params.append('client_id', CLIENT_ID);
  params.append('client_secret', CLIENT_SECRET);
  params.append('code', code);
  params.append('redirect_uri', redirectUri);

  try {
    const response = await axios.post(tokenUrl, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    
    const { access_token, refresh_token } = response.data;
    saveToken(access_token, refresh_token);
    return access_token;
  } catch (error) {
    console.error('Failed to exchange code for token', error);
    throw error;
  }
};

export const refreshToken = async () => {
  const rToken = getRefreshToken();
  if (!rToken) throw new Error('No refresh token available');

  // Again, dynamically determine realm
  const hostname = window.location.hostname;
  let realm = "anunextgen";
  if (hostname !== "localhost" && hostname !== "anunextgen.com") {
    realm = hostname.split('.')[0];
  }
  const tokenUrl = `http://localhost:8080/realms/${realm}/protocol/openid-connect/token`;

  const params = new URLSearchParams();
  params.append('grant_type', 'refresh_token');
  params.append('client_id', CLIENT_ID);
  params.append('client_secret', CLIENT_SECRET);
  params.append('refresh_token', rToken);

  try {
    const response = await axios.post(tokenUrl, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    
    const { access_token, refresh_token } = response.data;
    saveToken(access_token, refresh_token);
    return access_token;
  } catch (error) {
    console.error('Failed to refresh token', error);
    clearToken();
    throw error;
  }
};
