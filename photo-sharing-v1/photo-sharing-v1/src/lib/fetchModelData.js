/**
 * fetchModel - Fetch a model from the web server.
 *
 * @param {string} url      The full path relative to backend root, e.g. "/api/user/list" or "/admin/login".
 * @param {object} options  Optional fetch options.
 * @returns {Promise}       Promise that resolves to the data or null on error.
 */
const BACKEND_URL = "https://didactic-journey-p7rj7wrggrx7frxv9-8081.app.github.dev"; // change to "http://localhost:8081" for local development

async function fetchModel(url, options = {}) {
  try {
    const fullUrl = `${BACKEND_URL}${url.startsWith("/") ? url : "/" + url}`;
    const response = await fetch(fullUrl, {
      credentials: "include",
      ...options,
      headers: {
        ...options.headers,
        ...(options.body && !(options.body instanceof FormData)
          ? { "Content-Type": "application/json" }
          : {}),
      },
    });

    if (!response.ok) {
      const text = await response.text();
      const err = new Error(text || `HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return await response.json();
    }
    return await response.text();
  } catch (error) {
    console.error("Error fetching model:", error);
    throw error; 
  }
}

export default fetchModel;
export { BACKEND_URL };