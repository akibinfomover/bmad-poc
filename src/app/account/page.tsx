"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const EMPTY_FORM = {
   firstName: "",
   lastName: "",
   shippingName: "",
   shippingPhone: "",
   shippingLine1: "",
   shippingLine2: "",
   shippingCity: "",
   shippingState: "",
   shippingPostalCode: "",
   shippingCountry: "",
};

export default function AccountPage() {
   const [form, setForm] = useState(EMPTY_FORM);
   const [loading, setLoading] = useState(true);
   const [saving, setSaving] = useState(false);
   const [message, setMessage] = useState("");
   const [error, setError] = useState("");
   const [isAuthenticated, setIsAuthenticated] = useState(false);

   useEffect(() => {
      let alive = true;
      async function loadProfile() {
         setLoading(true);
         setError("");
         const response = await fetch("/api/account/profile");
         const body = await response.json().catch(() => ({}));
         if (!alive) {
            return;
         }

         if (!response.ok) {
            if (response.status === 401) {
               setIsAuthenticated(false);
               setError("Please sign in to view and update your account settings.");
            } else {
               setError(body?.error?.message ?? "Failed to load profile.");
            }
            setLoading(false);
            return;
         }

         setIsAuthenticated(true);
         setForm({
            firstName: body.data.profile.firstName ?? "",
            lastName: body.data.profile.lastName ?? "",
            shippingName: body.data.defaultShipping.name ?? "",
            shippingPhone: body.data.defaultShipping.phone ?? "",
            shippingLine1: body.data.defaultShipping.line1 ?? "",
            shippingLine2: body.data.defaultShipping.line2 ?? "",
            shippingCity: body.data.defaultShipping.city ?? "",
            shippingState: body.data.defaultShipping.state ?? "",
            shippingPostalCode: body.data.defaultShipping.postalCode ?? "",
            shippingCountry: body.data.defaultShipping.country ?? "",
         });
         setLoading(false);
      }
      loadProfile();

      return () => {
         alive = false;
      };
   }, []);

   function onChange(field: keyof typeof EMPTY_FORM, value: string) {
      setForm(prev => ({ ...prev, [field]: value }));
   }

   async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();
      setSaving(true);
      setMessage("");
      setError("");

      const response = await fetch("/api/account/profile", {
         method: "PATCH",
         headers: { "content-type": "application/json" },
         body: JSON.stringify({
            profile: {
               firstName: form.firstName,
               lastName: form.lastName,
            },
            defaultShipping: {
               name: form.shippingName,
               phone: form.shippingPhone,
               line1: form.shippingLine1,
               line2: form.shippingLine2,
               city: form.shippingCity,
               state: form.shippingState,
               postalCode: form.shippingPostalCode,
               country: form.shippingCountry,
            },
         }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
         if (response.status === 401) {
            setError("Please sign in to update your account settings.");
         } else {
            setError(body?.error?.message ?? "Unable to save account settings.");
         }
         setSaving(false);
         return;
      }

      setMessage("Profile and default shipping updated.");
      setSaving(false);
   }

   if (loading) {
      return <main className="mx-auto max-w-2xl p-6">Loading account settings...</main>;
   }

   return (
      <main className="mx-auto max-w-2xl p-6">
         <h1 className="text-2xl font-semibold mb-6">Account Settings</h1>

         {!isAuthenticated && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
               <p className="text-yellow-800">{error || "Please sign in to view and update your account settings."}</p>
               <div className="mt-4 space-x-4">
                  <Link
                     href="/api/auth/sign-in"
                     className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                     Sign In
                  </Link>
                  <Link
                     href="/api/auth/register"
                     className="inline-block bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  >
                     Register
                  </Link>
               </div>
            </div>
         )}

         {/* {isAuthenticated && ( */}
         <form className="space-y-4" onSubmit={onSubmit}>
            <div className="grid gap-3 sm:grid-cols-2">
               <label className="flex flex-col gap-1">
                  <span>First Name</span>
                  <input
                     className="rounded border p-2"
                     value={form.firstName}
                     onChange={e => onChange("firstName", e.target.value)}
                     required
                  />
               </label>
               <label className="flex flex-col gap-1">
                  <span>Last Name</span>
                  <input
                     className="rounded border p-2"
                     value={form.lastName}
                     onChange={e => onChange("lastName", e.target.value)}
                     required
                  />
               </label>
            </div>

            <h2 className="text-lg font-medium pt-2">Default Shipping</h2>
            <div className="grid gap-3 sm:grid-cols-2">
               <label className="flex flex-col gap-1">
                  <span>Recipient Name</span>
                  <input
                     className="rounded border p-2"
                     value={form.shippingName}
                     onChange={e => onChange("shippingName", e.target.value)}
                     required
                  />
               </label>
               <label className="flex flex-col gap-1">
                  <span>Phone</span>
                  <input
                     className="rounded border p-2"
                     value={form.shippingPhone}
                     onChange={e => onChange("shippingPhone", e.target.value)}
                     required
                  />
               </label>
               <label className="flex flex-col gap-1 sm:col-span-2">
                  <span>Address Line 1</span>
                  <input
                     className="rounded border p-2"
                     value={form.shippingLine1}
                     onChange={e => onChange("shippingLine1", e.target.value)}
                     required
                  />
               </label>
               <label className="flex flex-col gap-1 sm:col-span-2">
                  <span>Address Line 2 (Optional)</span>
                  <input
                     className="rounded border p-2"
                     value={form.shippingLine2}
                     onChange={e => onChange("shippingLine2", e.target.value)}
                  />
               </label>
               <label className="flex flex-col gap-1">
                  <span>City</span>
                  <input
                     className="rounded border p-2"
                     value={form.shippingCity}
                     onChange={e => onChange("shippingCity", e.target.value)}
                     required
                  />
               </label>
               <label className="flex flex-col gap-1">
                  <span>State</span>
                  <input
                     className="rounded border p-2"
                     value={form.shippingState}
                     onChange={e => onChange("shippingState", e.target.value)}
                     required
                  />
               </label>
               <label className="flex flex-col gap-1">
                  <span>Postal Code</span>
                  <input
                     className="rounded border p-2"
                     value={form.shippingPostalCode}
                     onChange={e => onChange("shippingPostalCode", e.target.value)}
                     required
                  />
               </label>
               <label className="flex flex-col gap-1">
                  <span>Country</span>
                  <input
                     className="rounded border p-2"
                     value={form.shippingCountry}
                     onChange={e => onChange("shippingCountry", e.target.value)}
                     required
                  />
               </label>
            </div>

            <button className="rounded bg-black px-4 py-2 text-white disabled:opacity-60" type="submit" disabled={saving}>
               {saving ? "Saving..." : "Save Settings"}
            </button>
         </form>
         {/* )} */}

         {message ? <p className="mt-4 text-green-700">{message}</p> : null}
         {error && isAuthenticated ? <p className="mt-4 text-red-700">{error}</p> : null}
      </main>
   );
}
