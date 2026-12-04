import {summarizeCapture} from "./capture.mjs";
self.onmessage = ({data}) => {
  try { self.postMessage({summary:summarizeCapture(data)}); }
  catch (err) { self.postMessage({error:err.message}); }
};

