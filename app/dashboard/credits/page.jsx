"use client";

import React, { useContext, useState } from "react";
import { UserDetailContext } from "@/app/_context/UserDetailContext";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { PayPalButtons } from "@paypal/react-paypal-js";

const PLANS = [
  { id: "starter", name: "Starter", credits: 10, price: "$5" },
  { id: "pro", name: "Pro", credits: 30, price: "$12" },
  { id: "ultimate", name: "Ultimate", credits: 80, price: "$25" },
];

function CreditsPage() {
  const { userDetail, setUserDetail } = useContext(UserDetailContext);
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const selectedPlan = PLANS.find((p) => p.id === selectedPlanId) || null;

  const onSelectPlan = (plan) => {
    setSelectedPlanId(plan.id);
    setStatusMessage("");
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold">Get more credits</h1>
          <p className="text-muted-foreground mt-1">
            Choose a package to generate more AI room redesigns.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full">
          <Image
            src="/star.png"
            width={20}
            height={20}
            alt="Credits icon"
          />
          <span className="text-sm text-muted-foreground">Current credits</span>
          <span className="font-semibold">
            {userDetail?.credits ?? 0}
          </span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className="border rounded-2xl p-6 flex flex-col justify-between bg-white shadow-sm"
          >
            <div className="space-y-2">
              <h2 className="text-xl font-semibold">{plan.name}</h2>
              <p className="text-3xl font-bold">{plan.price}</p>
              <p className="text-sm text-muted-foreground">
                {plan.credits} credits for room redesigns.
              </p>
            </div>

            <Button
              className="mt-6 w-full"
              variant={selectedPlanId === plan.id ? "default" : "outline"}
              onClick={() => onSelectPlan(plan)}
            >
              {selectedPlanId === plan.id ? "Selected" : `Select ${plan.name}`}
            </Button>
          </div>
        ))}
      </div>

      {selectedPlan && (
        <div className="space-y-3 max-w-md">
          <h2 className="text-lg font-semibold">
            Complete payment for {selectedPlan.name}
          </h2>
          <p className="text-sm text-muted-foreground">
            You will be redirected through PayPal to pay {selectedPlan.price}.
            After a successful payment, your credits will be updated
            automatically.
          </p>

          {!userDetail?.email && (
            <p className="text-sm text-red-500">
              You must be logged in to purchase credits.
            </p>
          )}

          {userDetail?.email && (
            <div className="border rounded-xl p-4 bg-white shadow-sm">
              <PayPalButtons
                style={{ layout: "vertical" }}
                disabled={isProcessing}
                createOrder={async () => {
                  try {
                    setIsProcessing(true);
                    setStatusMessage("");

                    const res = await fetch("/api/paypal/create-order", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ planId: selectedPlan.id }),
                    });

                    const data = await res.json();
                    if (!res.ok || !data.id) {
                      throw new Error(data.error || "Failed to create order");
                    }

                    return data.id;
                  } catch (err) {
                    console.error(err);
                    setStatusMessage(
                      "Failed to create PayPal order. Please try again."
                    );
                    throw err;
                  } finally {
                    setIsProcessing(false);
                  }
                }}
                onApprove={async (data) => {
                  try {
                    setIsProcessing(true);
                    setStatusMessage("");

                    const res = await fetch("/api/paypal/capture-order", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        orderID: data.orderID,
                        planId: selectedPlan.id,
                        userEmail: userDetail.email,
                      }),
                    });

                    const result = await res.json();
                    if (!res.ok || !result.ok) {
                      throw new Error(result.error || "Failed to capture order");
                    }

                    setUserDetail((prev) => ({
                      ...prev,
                      credits: result.credits,
                    }));

                    setStatusMessage(
                      `Payment successful! Your credits have been updated to ${result.credits}.`
                    );
                  } catch (err) {
                    console.error(err);
                    setStatusMessage(
                      "Payment was completed but we could not update your credits automatically. Please contact support."
                    );
                  } finally {
                    setIsProcessing(false);
                  }
                }}
                onError={(err) => {
                  console.error(err);
                  setStatusMessage(
                    "Something went wrong with PayPal. Please try again."
                  );
                }}
              />
            </div>
          )}

          {statusMessage && (
            <p className="text-sm text-muted-foreground">{statusMessage}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default CreditsPage;


