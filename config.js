// Addresses of the blog API, which also holds the projects.
// On http://localhost:5500 the site uses the API running on this computer.
const API_HOST = location.hostname === "localhost"
    ? "http://localhost:8080"
    : "https://blog-api-8704.onrender.com";

const API_URL = `${API_HOST}/posts`;
const PROJECTS_URL = `${API_HOST}/projects`;
