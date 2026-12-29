"use client";

import { useState } from "react";
import AuthCard from "@/components/auth/organisms/AuthCard";
import SupportedBrands from "@/components/auth/SupportedBrands";
import NeonGridBeams from "@/components/shared/atoms/NeonGridBeams";
import { authApi } from "@/lib/api";

const SIGNUP_FIELDS = [
  {
    id: "fullName",
    name: "fullName",
    label: "Owner Full Name",
    type: "text",
    placeholder: "Karl Friedrich Benz",
    icon: "person",
    required: true,
  },
  {
    id: "email",
    name: "email",
    label: "Fill your Email",
    type: "email",
    placeholder: "owner@example.com",
    icon: "alternate_email",
    required: true,
  },
  {
    id: "password",
    name: "password",
    label: "Create Password",
    type: "password",
    placeholder: "••••••••••••",
    icon: "lock",
    required: true,
  },
];

export default function SignupPage() {
  const [formValues, setFormValues] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFeedback("");

    if (!agreeTerms) {
      setErrorMessage("Please accept the service passport terms to continue.");
      return;
    }

    try {
      setIsSubmitting(true);
      await authApi.signup(formValues);
      setFeedback("Garage account created! Redirecting to GarasiU Dashboard...");
      window.location.assign("/dashboard");
    } catch (err) {
      setErrorMessage(err?.message || "Failed to register garage account");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden">
      <NeonGridBeams gridSize={32} />

      <main className="relative z-10 flex flex-1 items-center justify-center px-6 py-10">
        <AuthCard
          title="Open Your Garage"
          subtitle="No ten-second cars without proper care. Open your bay and own every maintenance here"
          fields={SIGNUP_FIELDS}
          formValues={formValues}
          onFieldChange={handleFieldChange}
          rememberChecked={agreeTerms}
          onRememberChange={(e) => setAgreeTerms(e.target.checked)}
          rememberLabel="Sync initial telemetry & accept service passport terms"
          submitLabel="Register Garage"
          submitIcon="person_add"
          onSubmit={handleSubmit}
          footerPrompt="Already have a garage account?"
          footerLinkLabel="Sign In Here"
          footerLinkHref="/sign-in"
          feedbackMessage={feedback}
          errorMessage={errorMessage}
          isSubmitting={isSubmitting}
        />
      </main>

      <SupportedBrands />
    </div>
  );
}
