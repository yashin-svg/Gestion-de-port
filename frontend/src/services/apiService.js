const BASE_URL = "http://127.0.0.1:8000/blog/api";

export const fetchApi = async (endpoint, method = "GET", body = null) => {
  try {
    const options = {
      method,
      headers: {
        "Content-Type": "application/json",
      },
    };
    if (body) {
      options.body = JSON.stringify(body);
    }
    const res = await fetch(`${BASE_URL}/${endpoint}`, options);
    if (res.ok) {
      if (res.status === 204) return true;
      return await res.json();
    }
  } catch (err) {
    console.warn(`API call failed for ${endpoint}:`, err);
  }
  return null;
};
