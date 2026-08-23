import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireOrganiser, UnauthorisedError } from "@/lib/auth";

export async function POST() {
  try {
    await requireOrganiser();
    const supabase = createClient();

    const { data: results } = await supabase.from("results").select("position");
    if (!results || results.length < 3) {
      return NextResponse.json(
        { error: "Select all three positions (1st, 2nd, 3rd) before publishing." },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("results")
      .update({ published: true })
      .in("position", ["first", "second", "third"]);

    if (error) {
      return NextResponse.json({ error: "Could not publish results." }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof UnauthorisedError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unexpected error." }, { status: 500 });
  }
}
