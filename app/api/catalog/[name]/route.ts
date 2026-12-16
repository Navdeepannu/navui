import { getPublicCatalog } from "@/lib/discovery";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const item = getPublicCatalog().find((item) => item.name === name);
  return Response.json(item ?? { error: "Not found" }, {
    status: item ? 200 : 404,
    headers: {
      "Cache-Control": item ? "public, max-age=300, s-maxage=3600" : "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
