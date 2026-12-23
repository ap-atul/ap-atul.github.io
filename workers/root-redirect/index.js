// atulpatare.in -> www.atulpatare.in, keeping the path and query string.
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = "https:";
    url.hostname = "www.atulpatare.in";
    return new Response(null, {
      status: 308,
      headers: {
        Location: url.href,
        "Strict-Transport-Security": "max-age=63072000",
      },
    });
  },
};
