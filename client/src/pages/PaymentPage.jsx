import React, { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { toast } from "react-toastify";

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

const PaymentForm = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  const plan = useSelector((state) => state.subscription.plan) || "Basic";
  const { user } = useSelector((state) => state.auth);

  const amount = plan === "Standard" ? 2999 : 299;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!user) {
      toast.error("Please log in to purchase a subscription.");
      navigate("/login");
      return;
    }

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const res = await api.post("/payments/pay", {
        customerId: user._id,
        amount,
      });

      const paymentIntentResponse = res.data;

      // Confirm payment with Stripe if clientSecret is returned
      if (paymentIntentResponse.clientSecret) {
        const { error: confirmError } = await stripe.confirmCardPayment(
          paymentIntentResponse.clientSecret,
          {
            payment_method: {
              card: elements.getElement(CardElement),
            },
          }
        );

        if (confirmError) {
          toast.error(confirmError.message || "Card verification failed.");
          setIsProcessing(false);
          return;
        }
      }

      setIsSuccess(true);
      toast.success("Subscription activated successfully!");
      setTimeout(() => {
        navigate("/menu");
      }, 1500);
    } catch (err) {
      console.error("Payment error:", err);
      toast.error(err.response?.data?.error || "Error processing payment");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white p-8 rounded-2xl shadow-xl mt-12 border border-gray-100">
      {isSuccess ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold">
            ✓
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Payment Successful!
          </h2>
          <p className="text-gray-500">Your {plan} subscription is active. Redirecting to menu...</p>
        </div>
      ) : (
        <>
          <h3 className="text-3xl font-black text-center mb-2 text-orange-500">
            FoodHub Pass
          </h3>
          <p className="text-lg font-semibold text-center mb-6 text-gray-700">
            {plan} Plan Subscription (₹{amount})
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="border border-gray-200 p-4 rounded-xl bg-gray-50">
              <CardElement className="py-2" />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 text-white rounded-xl font-bold mt-4 transition shadow-md bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 cursor-pointer"
              disabled={isProcessing || !stripe}
            >
              {isProcessing ? "Processing Payment..." : `Pay ₹${amount} Now`}
            </button>
          </form>
        </>
      )}
    </div>
  );
};

const PaymentPage = () => {
  return (
    <Elements stripe={stripePromise}>
      <PaymentForm />
    </Elements>
  );
};

export default PaymentPage;
