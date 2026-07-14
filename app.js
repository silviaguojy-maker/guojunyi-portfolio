export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let pathname = url.pathname;

    if (pathname === "/") {
      pathname = "/index.html";
    }

    return env.ASSETS.fetch(new Request(new URL(pathname, url), request));
  },
};
