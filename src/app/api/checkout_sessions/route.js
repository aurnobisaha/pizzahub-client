
import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { stripe } from "../../../lib/stripe";
import { getUserSession } from "../../../lib/server";

export async function POST() {
  try {
    // Get logged-in user session
    const userSession = await getUserSession();
    const user = userSession?.user;

    // Check login
    if (!user) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    // Only vendors can purchase Premium
    if (user.role !== "vendor") {
      return NextResponse.json(
        { error: "Only vendors can upgrade to Premium." },
        { status: 403 }
      );
    }

    // Blocked users cannot purchase
    if (user.isBlocked) {
      return NextResponse.json(
        { error: "Your account is blocked." },
        { status: 403 }
      );
    }

    const headersList = await headers();
    const origin = headersList.get("origin");

    if (!origin) {
      throw new Error("Origin not found.");
    }

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price: 'price_1UoQgdGK3tT6xAHtOK7D9uC6',
          quantity: 1,
        },
      ],

      mode: "subscription",

      customer_email: userSession?.user?.email,

      metadata: {
        userId: userSession?.user?.id,
        integration_identifier: "pizzahub001",
      },

      subscription_data: {
        metadata: {
          userId: userSession?.user?.id,
        },
      },

      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,

      cancel_url: `${origin}/vendor/subscription?canceled=true`,
    });

    return NextResponse.redirect(session.url, 303);
  } catch (err) {
    console.error("Stripe Checkout Error:", err);

    return NextResponse.json(
      { error: err.message || "Something went wrong." },
      { status: 500 }
    );
  }
}
