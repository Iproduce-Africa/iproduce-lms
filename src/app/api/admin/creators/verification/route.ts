import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendCreatorVerificationEmail } from "@/lib/email/creator-verification";

/**
 * Creator verification decisions.
 *
 * PATCH reviews a pending application (keyed by request id); POST withdraws
 * an approved one (keyed by creator id). Both ids live in the body rather
 * than the path: they identify different things, and a single `[id]`
 * segment standing for either is how you get them swapped by mistake.
 *
 * Authorization is the RPC's job -- both check `has_admin_permission
 * ('creators')` as security definers, so there is no window where this
 * route's own check and the database's could disagree.
 */

function permissionStatus(message: string) {
  return message.includes("access required") ? 403 : 400;
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => null);
  const requestId =
    body && typeof body.requestId === "string" ? body.requestId : "";

  if (
    !requestId ||
    (body.decision !== "approved" && body.decision !== "rejected")
  ) {
    return NextResponse.json(
      { error: "A request id and valid decision are required." },
      { status: 400 },
    );
  }

  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (body.decision === "rejected" && reason.length < 3) {
    return NextResponse.json(
      { error: "Provide a reason for rejecting this verification." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc(
    "admin_review_creator_verification",
    { request_id: requestId, decision: body.decision, reason },
  );

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: permissionStatus(error.message) },
    );
  }

  const creator = data?.[0];
  if (!creator) {
    return NextResponse.json(
      { error: "The verification decision was not returned." },
      { status: 500 },
    );
  }

  const email = await sendCreatorVerificationEmail({
    email: creator.creator_email,
    name: creator.creator_name,
    decision: body.decision,
    reason,
  });

  return NextResponse.json({
    ok: true,
    emailSent: email.sent,
    emailError: email.error,
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const creatorId =
    body && typeof body.creatorId === "string" ? body.creatorId : "";
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";

  if (!creatorId) {
    return NextResponse.json(
      { error: "A creator id is required." },
      { status: 400 },
    );
  }
  if (reason.length < 3) {
    return NextResponse.json(
      { error: "Provide a reason for withdrawing this verification." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc(
    "admin_revoke_creator_verification",
    { target_user_id: creatorId, reason },
  );

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: permissionStatus(error.message) },
    );
  }

  const creator = data?.[0];
  if (!creator) {
    return NextResponse.json(
      { error: "The verification change was not returned." },
      { status: 500 },
    );
  }

  const email = await sendCreatorVerificationEmail({
    email: creator.creator_email,
    name: creator.creator_name,
    decision: "revoked",
    reason,
  });

  return NextResponse.json({
    ok: true,
    emailSent: email.sent,
    emailError: email.error,
  });
}
