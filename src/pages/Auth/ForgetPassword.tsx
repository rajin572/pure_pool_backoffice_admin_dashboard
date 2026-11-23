import AuthLayout from "@/Components/Shared/AuthLayout";
import { Button } from "@/Components/ui/button";
import { FormInput } from "@/Components/ui/CustomUi/ReuseForm/Form";
import { FieldGroup } from "@/Components/ui/field";
import { useForgotPasswordMutation } from "@/redux/features/auth/authApi";
import { hasSession } from "@/utils/authStorage";
import { resetFlow } from "@/utils/session";
import tryCatchWrapper from "@/utils/tryCatchWrapper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { FaArrowLeftLong } from "react-icons/fa6";
import { MdOutlineEmail } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import z from "zod";

const forgetPassSchema = z.object({
    email: z.email("Invalid email address").min(1, "Email is required"),
});

const ForgotPassword = () => {
    const form = useForm({
        resolver: zodResolver(forgetPassSchema),
        defaultValues: {
            email: resetFlow.getEmail() ?? "",
        },
    });

    const router = useNavigate();
    const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

    useEffect(() => {
        if (hasSession()) router("/", { replace: true });
    }, [router]);

    const onFinish = async (data: z.infer<typeof forgetPassSchema>) => {
        // The backend answers the same way whether or not the email exists.
        const res = await tryCatchWrapper(
            forgotPassword,
            { body: data },
            {
                toastLoadingMessage: "Sending code...",
                toastSuccessMessage: "If that email has an account, a 6-digit code is on its way.",
            }
        );
        if (res?.success) {
            resetFlow.clear();
            resetFlow.setEmail(data.email);
            router("/forgot-password/otp-verify");
        }
    };
    return (
        <AuthLayout
            subtitle="Reset your password"
            cardTitle="Forgot Password?"
            cardDescription="Enter your email address and we will send you a verification code"
        >
            <form onSubmit={form.handleSubmit(onFinish)}>
                <FieldGroup>
                    <FormInput
                        prefix={<MdOutlineEmail size={18} />}
                        control={form.control}
                        name="email"
                        label="Email Address"
                        placeholder="admin@dashboard.com"
                        inputClassName="bg-primary-color! border-base-color/30!"
                    />
                    <Button variant="secondary" className="w-full" type="submit" disabled={isLoading}>
                        {isLoading ? "Sending..." : "Send OTP Code"}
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
export default ForgotPassword;
