import axios from "axios";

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
