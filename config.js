// Address of the blog API, shared by blog.js and blog-post.js.
// On http://localhost:5500 the site uses the API running on this computer.
const API_URL = location.hostname === "localhost"
    ? "http://localhost:8080/posts"
    : "https://blog-api-8704.onrender.com/posts";
