import AuthLayout from "@/Components/Shared/AuthLayout";
import { Button } from "@/Components/ui/button";
import { FormInput, FormPassword } from "@/Components/ui/CustomUi/ReuseForm/Form";
import { FieldGroup } from "@/Components/ui/field";
import { useAcceptStaffInviteMutation } from "@/redux/features/auth/authApi";
import tryCatchWrapper from "@/utils/tryCatchWrapper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FaArrowLeftLong } from "react-icons/fa6";
import { MdPassword } from "react-icons/md";
import { Link, useSearchParams } from "react-router-dom";
import z from "zod";

// Backend rules: 12 to 72 characters.
const acceptInviteSchema = z
  .object({
    token: z.string().min(1, "Enter the invitation token from your email"),
    password: z.string().min(12, "Password must be at least 12 characters").max(72, "Password must be at most 72 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export default function AcceptInvite() {
  const [searchParams] = useSearchParams();
  const [acceptInvite, { isLoading }] = useAcceptStaffInviteMutation();
  const [done, setDone] = useState(false);
  // The token lives only in the URL and this page's state.
  const tokenFromUrl = searchParams.get("token")?.trim() || "";

  const form = useForm({
    resolver: zodResolver(acceptInviteSchema),
    defaultValues: { token: tokenFromUrl, password: "", confirmPassword: "" },
  });

  const onFinish = async (data: z.infer<typeof acceptInviteSchema>) => {
    const res = await tryCatchWrapper(
      acceptInvite,
      { body: { token: data.token.trim(), password: data.password } },
      { toastLoadingMessage: "Setting up your account..." }
    );
    if (res?.success) {
      form.reset();
      setDone(true);
    }
  };

  if (done) {
    return (
      <AuthLayout
        subtitle="Invitation accepted"
        cardTitle="Your password is set"
        cardDescription="Your account is ready. Sign in with your email and the password you just chose."
      >
        <Button asChild variant="secondary" className="w-full">
          <Link to="/sign-in" replace>Go to sign in</Link>
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      subtitle="Accept your invitation"
      cardTitle="Set your password"
      cardDescription="Choose a password of at least 12 characters to activate your staff account. Invitations expire after 48 hours."
    >
      <form onSubmit={form.handleSubmit(onFinish)}>
        <FieldGroup>
          {!tokenFromUrl && (
            <FormInput
              control={form.control}
              name="token"
              label="Invitation token"
              placeholder="Paste the token from your invitation email"
              inputClassName="bg-primary-color! border-base-color/30!"
            />
          )}
          <FormPassword
            prefix={<MdPassword size={18} />}
            control={form.control}
            name="password"
            label="New Password"
            placeholder="At least 12 characters"
            inputClassName="bg-primary-color! border-base-color/30!"
          />
          <FormPassword
            prefix={<MdPassword size={18} />}
            control={form.control}
            name="confirmPassword"
            label="Confirm New Password"
            placeholder="Re-enter your password"
            inputClassName="bg-primary-color! border-base-color/30!"
          />
          <Button variant="secondary" className="w-full" type="submit" disabled={isLoading}>
            {isLoading ? "Setting up..." : "Accept invitation"}
          </Button>
        </FieldGroup>
      </form>

      <Link
        to="/sign-in"
        className="flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-base-color transition-colors mt-6"
      >
        <FaArrowLeftLong className="size-3.5" />
        Back to Login
      </Link>
    </AuthLayout>
  );
}
