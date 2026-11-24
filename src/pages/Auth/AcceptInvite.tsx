import AuthLayout from "@/Components/Shared/AuthLayout";
import { Button } from "@/Components/ui/button";
import { FormInput, FormPassword } from "@/Components/ui/CustomUi/ReuseForm/Form";
import { FieldGroup } from "@/Components/ui/field";
import { useAcceptStaffInviteMutation } from "@/redux/features/auth/authApi";
import tryCatchWrapper from "@/utils/tryCatchWrapper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FaArrowLeftLong } from "react-icons/fa6";
import { MdPassword } from "react-icons/md";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import z from "zod";

// Backend requires staff invite passwords to be at least 12 characters.
const acceptInviteSchema = z
  .object({
    token: z.string().min(1, "Paste the invitation token from your email"),
    password: z.string().min(12, "Password must be at least 12 characters").max(72),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export default function AcceptInvite() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [acceptInvite, { isLoading }] = useAcceptStaffInviteMutation();

  const form = useForm({
    resolver: zodResolver(acceptInviteSchema),
    defaultValues: {
      token: searchParams.get("token") || "",
      password: "",
      confirmPassword: "",
    },
  });

  const onFinish = async (data: z.infer<typeof acceptInviteSchema>) => {
    const res = await tryCatchWrapper(
      acceptInvite,
      { body: { token: data.token.trim(), password: data.password } },
      {
        toastLoadingMessage: "Setting up your account...",
        toastSuccessMessage: "Invitation accepted. Sign in with your new password.",
      }
    );
    if (res?.success) navigate("/sign-in", { replace: true });
  };

  return (
    <AuthLayout
      subtitle="Accept your invitation"
      cardTitle="Set your password"
      cardDescription="The invitation email has a 48-hour token (not a link yet) — paste it below along with your new password."
    >
      <form onSubmit={form.handleSubmit(onFinish)}>
        <FieldGroup>
          <FormInput
            control={form.control}
            name="token"
            label="Invitation token"
            placeholder="Paste the token from your invitation email"
            inputClassName="bg-primary-color! border-base-color/30!"
          />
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
            placeholder="Enter your password"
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
