"use client";

import { useEffect, useState } from "react";
import { checkoutVerify } from "@/lib/payment";

export default function Verification({
  sessionId,
  status,
  email,
  metadata,
  paymentIntentId,
  paymentStatus,
}) {
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        const result = await checkoutVerify(sessionId);

        if (result.success) {
          setSuccess(true);
          setMessage(result.message);
        } else {
          setMessage(
            result.error || "Payment verification failed."
          );
        }
      } catch (error) {
        setMessage(
          error.message || "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId]);

  return (
    <section className="mx-auto max-w-2xl space-y-5 p-8">
      {loading ? (
        <h1 className="text-2xl font-bold">
          Verifying your payment...
        </h1>
      ) : success ? (
        <h1 className="text-3xl font-bold text-green-600">
          Payment Successful!
        </h1>
      ) : (
        <h1 className="text-2xl font-bold text-red-600">
          Payment Verification Failed
        </h1>
      )}

      {message && <p>{message}</p>}

      {!loading && success && (
        <div className="space-y-3 rounded-xl border p-5">
          <p>
            <strong>Status:</strong> {status}
          </p>

          <p>
            <strong>Customer Email:</strong>{" "}
            {email || "Not available"}
          </p>

          <p>
            <strong>Payment Status:</strong> {paymentStatus}
          </p>

          <p>
            <strong>Payment Intent:</strong>{" "}
            {paymentIntentId || "Not available"}
          </p>

          <div>
            <strong>Metadata:</strong>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-gray-900 p-3 text-sm text-white">
  {JSON.stringify(metadata || {}, null, 2)}
</pre>
          </div>
        </div>
      )}
    </section>
  );
}