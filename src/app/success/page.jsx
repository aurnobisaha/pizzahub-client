import { redirect } from "next/navigation";
import { stripe } from "../../lib/stripe";
import Verification from "./verification";

export default async function Success({ searchParams }) {
  const { session_id } = await searchParams;

  if (!session_id) {
    throw new Error("Please provide a valid session_id.");
  }

  const {
    status,
    customer_email,
    customer_details,
    metadata,
    payment_intent,
    payment_status,
  } = await stripe.checkout.sessions.retrieve(session_id, {
    expand: ["line_items", "payment_intent"],
  });

  if (status === "open") {
    return redirect("/");
  }

  if (status === "complete") {
    const email =
      customer_email || customer_details?.email;

    const paymentIntentId =
      typeof payment_intent === "string"
        ? payment_intent
        : payment_intent?.id;

    return (
      <Verification
        sessionId={session_id}
        status={status}
        email={email}
        metadata={metadata}
        paymentIntentId={paymentIntentId}
        paymentStatus={payment_status}
      />
    );
  }

  return <p>Unable to verify payment status.</p>;
}