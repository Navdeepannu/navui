import { searchCatalog } from "@/lib/discovery";

export function GET(request: Request) {
  const items = searchCatalog(new URL(request.url).searchParams);
  return Response.json(
    { version: 1, total: items.length, items },
    {
      headers: {
        "Cache-Control": "public, max-age=300, s-maxage=3600",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
