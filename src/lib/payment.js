import { authClient } from "@/lib/auth-client";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://pizzahub-server-theta.vercel.app";

export const checkoutVerify = async (sessionId) => {
  const tokenResult = await authClient.token();
  const token = tokenResult.data?.token;

  const response = await fetch(
    `${BASE_URL}/vendor/subscription/verify`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ sessionId }),
    }
  );

  return response.json();
};