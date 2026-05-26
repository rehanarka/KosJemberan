export const runtime = "nodejs";

function getBearerToken(request: Request) {
  const authorization = request.headers.get("authorization") ?? "";

  if (!authorization.toLowerCase().startsWith("bearer ")) {
    return "";
  }

  return authorization.slice(7).trim();
}

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET ?? "";

  if (cronSecret) {
    const token = getBearerToken(request);

    if (token !== cronSecret) {
      return Response.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return Response.json({ ok: false, message: "Supabase environment variables are missing." }, { status: 500 });
  }

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/kos?select=id&limit=1`, {
      method: "GET",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const message = await response.text();
      return Response.json(
        {
          ok: false,
          message: "Supabase ping failed.",
          status: response.status,
          detail: message,
        },
        { status: 502 }
      );
    }

    const data = await response.json();

    return Response.json({
      ok: true,
      checkedAt: new Date().toISOString(),
      rows: Array.isArray(data) ? data.length : 0,
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
