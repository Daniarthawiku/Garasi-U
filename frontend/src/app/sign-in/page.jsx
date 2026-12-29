"use client";

import { useState } from "react";
import AuthCard from "@/components/auth/organisms/AuthCard";
import SupportedBrands from "@/components/auth/SupportedBrands";
import NeonGridBeams from "@/components/shared/atoms/NeonGridBeams";
import { authApi } from "@/lib/api";

const LOGIN_FIELDS = [
  {
    id: "identifier",
    name: "identifier",
    label: "Fill your Email",
    type: "email",
    placeholder: "owner@example.com",
    icon: "alternate_email",
    required: true,
  },
  {
    id: "password",
    name: "password",
    label: "Fill your Password",
    type: "password",
    placeholder: "••••••••••••",
    icon: "lock",
    required: true,
  },
];

function getSafeNextPath() {
  if (typeof window === "undefined") return "/dashboard";
  const next = new URLSearchParams(window.location.search).get("next");
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    return next;
  }
  return "/dashboard";
}

export default function AuthPage() {
  const [formValues, setFormValues] = useState({
    identifier: "",
    password: "",
  });
  const [rememberMe, setRememberMe] = useState(false);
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

    try {
      setIsSubmitting(true);
      await authApi.login({
        email: formValues.identifier,
        password: formValues.password,
        rememberMe,
      });
      setFeedback("Authentication successful! Redirecting to GarasiU Dashboard...");
      window.location.assign(getSafeNextPath());
    } catch (err) {
      setErrorMessage(err?.message || "Invalid email or password");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden">
      <NeonGridBeams gridSize={32} />

      <main className="relative z-10 flex flex-1 items-center justify-center px-6 py-10">
        <AuthCard
          title="Enter your Garage"
          subtitle="Pop the hood, check the logs, and make sure your ride is ready for the next run"
          fields={LOGIN_FIELDS}
          formValues={formValues}
          onFieldChange={handleFieldChange}
          rememberChecked={rememberMe}
          onRememberChange={(e) => setRememberMe(e.target.checked)}
          rememberLabel="Remember Me"
          submitLabel="Get In"
          submitIcon="login"
          onSubmit={handleSubmit}
          footerPrompt="Don't have an account?"
          footerLinkLabel="Create New"
          footerLinkHref="/sign-up"
          feedbackMessage={feedback}
          errorMessage={errorMessage}
          isSubmitting={isSubmitting}
        />
      </main>

      <SupportedBrands />
    </div>
  );
}
