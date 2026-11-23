import AuthLayout from "@/Components/Shared/AuthLayout";
import { Button } from "@/Components/ui/button";
import { FormPassword } from "@/Components/ui/CustomUi/ReuseForm/Form";
import { FieldGroup } from "@/Components/ui/field";
import { useResetPasswordMutation } from "@/redux/features/auth/authApi";
import { resetFlow } from "@/utils/session";
import tryCatchWrapper from "@/utils/tryCatchWrapper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { FaArrowLeftLong } from "react-icons/fa6";
import { MdPassword } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import z from "zod";

// Backend rule for new passwords: 10–72 characters.
const changePassSchema = z
    .object({
        password: z
            .string()
            .min(10, "Password must be at least 10 characters")
            .max(72, "Password must be at most 72 characters"),
        confirmPassword: z.string().min(1, "Please confirm your password"),
    })
    .refine((v) => v.password === v.confirmPassword, {
        message: "Passwords don't match",
        path: ["confirmPassword"],
    });

const UpdatePassword = () => {
    const form = useForm({
        resolver: zodResolver(changePassSchema),
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    });

    const router = useNavigate();
    const resetToken = resetFlow.getToken();
    const [resetPassword, { isLoading }] = useResetPasswordMutation();

    // Only reachable after a verified code.
    useEffect(() => {
        if (!resetToken) router("/forgot-password", { replace: true });
    }, [resetToken, router]);

    const onFinish = async (data: z.infer<typeof changePassSchema>) => {
        if (!resetToken) return;
        const res = await tryCatchWrapper(
            resetPassword,
            { body: { resetToken, newPassword: data.password } },
            {
                toastLoadingMessage: "Resetting password...",
                toastSuccessMessage: "Password updated. Sign in with your new password.",
            }
        );
        if (res?.success) {
            form.reset();
            resetFlow.clear();
            router("/sign-in", { replace: true });
        }
    };
    return (
        <AuthLayout
            subtitle="Reset your password"
            cardTitle="Reset password"
            cardDescription="Choose a strong password (at least 10 characters) to protect your account."
        >
            <form onSubmit={form.handleSubmit(onFinish)}>
                <FieldGroup>
                    <FormPassword
                        prefix={<MdPassword size={18} />}
                        control={form.control}
                        name="password"
                        label="New Password"
                        placeholder="Enter your password"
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
                        {isLoading ? "Resetting..." : "Reset Password"}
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
};
export default UpdatePassword;
