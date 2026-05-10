import axios from "axios";

// Điền URL Backend trên CodeSandbox của bạn vào đây.
// Nếu ở máy tính cá nhân để mặc định là http://localhost:8081
export const BACKEND_URL = "";

/**
 * fetchModel - Fetch a model from the web server.
 *
 * @param {string} url      The URL to issue the GET request.
 *
 */
function fetchModel(url) {
  return axios.get(url).then(res => res.data);
}

export default fetchModel;
