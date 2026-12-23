// Runs the restorer off the page's thread, so typing stays smooth while it works.
import { loadRestorer } from './restorer.js';

const ready = loadRestorer(new URL('./model/', import.meta.url).href);
ready.then(() => postMessage({ ready: true }), (e) => postMessage({ failed: String(e) }));
onmessage = async ({ data }) => {
  const r = await ready;
  postMessage({ id: data.id, output: r.restore(data.text) });
};
