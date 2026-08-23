import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireOrganiser, UnauthorisedError } from "@/lib/auth";

export async function POST() {
  try {
    await requireOrganiser();
    const supabase = createClient();

    const { error } = await supabase
      .from("results")
      .update({ published: false })
      .in("position", ["first", "second", "third"]);

    if (error) {
      return NextResponse.json({ error: "Could not unpublish results." }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof UnauthorisedError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unexpected error." }, { status: 500 });
  }
}
