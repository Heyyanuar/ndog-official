export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === "ndogubaya.pages.dev") {
    url.hostname = "www.ndogofficial.my.id";
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
