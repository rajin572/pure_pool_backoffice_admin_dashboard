import { useEffect, useState } from "react";
import OTPInput from "react-otp-input";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "@/Components/Shared/AuthLayout";
import { Button } from "@/Components/ui/button";
import { useForgotPasswordMutation, useVerifyResetCodeMutation } from "@/redux/features/auth/authApi";
import { resetFlow } from "@/utils/session";
import tryCatchWrapper from "@/utils/tryCatchWrapper";

const CODE_LENGTH = 6; // the backend sends 6-digit codes

const OTPVerify = () => {
  const router = useNavigate();
  const [otp, setOtp] = useState("");
  const email = resetFlow.getEmail();

  const [verifyCode, { isLoading: isVerifying }] = useVerifyResetCodeMutation();
  const [resendCode, { isLoading: isResending }] = useForgotPasswordMutation();

  // This step needs the email from the previous screen.
  useEffect(() => {
    if (!email) router("/forgot-password", { replace: true });
  }, [email, router]);

  const handleOTPSubmit = async () => {
    if (!email || otp.length !== CODE_LENGTH) return;
    const res = await tryCatchWrapper(
      verifyCode,
      { body: { email, code: otp } },
      { toastLoadingMessage: "Verifying code...", toastSuccessMessage: "Code verified" }
    );
    if (res?.success) {
      resetFlow.setToken(res.data.resetToken);
      setOtp("");
      router("/update-password");
    } else {
      setOtp("");
    }
  };

  const handleResendOtp = async () => {
    if (!email || isResending) return;
    // Requesting a reset again sends a fresh code.
    await tryCatchWrapper(
      resendCode,
      { body: { email } },
      { toastLoadingMessage: "Sending a new code...", toastSuccessMessage: "A new code is on its way." }
    );
  };

  return (
    <AuthLayout
      subtitle="Reset your password"
      cardTitle="Enter OTP Code"
      cardDescription={`Enter the ${CODE_LENGTH}-digit code sent to your email`}
    >
      <div className="text-center">
        <p className="text-sm text-gray-500">We sent a {CODE_LENGTH}-digit code to:</p>
        <p className="text-sm font-bold text-base-color mt-1">{email}</p>
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-base-color text-center mb-3">Enter OTP Code</p>
        <div className="flex justify-center">
          <OTPInput
            inputStyle="!w-[42px] h-[48px] sm:!w-[50px] sm:!h-[54px] text-lg !bg-primary-color border !border-base-color/30 rounded-lg !mr-2 last:!mr-0 !text-base-color"
            value={otp}
            onChange={(value) => setOtp(value.replace(/\D/g, ""))}
            numInputs={CODE_LENGTH}
            inputType="tel"
            shouldAutoFocus
            renderInput={(props) => <input {...props} required />}
          />
        </div>
      </div>

      <p className="text-sm text-gray-500 text-center mt-4">
        Didn't receive the code?{" "}
        <button
          type="button"
          onClick={handleResendOtp}
          disabled={isResending}
          className="text-secondary-color font-semibold cursor-pointer hover:underline disabled:opacity-50"
        >
          Resend OTP
        </button>
      </p>

      <Button
        onClick={handleOTPSubmit}
        variant="secondary"
        className="w-full mt-5"
        type="button"
        disabled={otp.length !== CODE_LENGTH || isVerifying}
      >
        {isVerifying ? "Verifying..." : "Verify OTP"}
      </Button>

      <Link
        to="/forgot-password"
        className="flex items-center justify-center text-sm font-medium text-base-color hover:text-secondary-color transition-colors mt-4"
      >
        Change Email
      </Link>
    </AuthLayout>
  );
};
export default OTPVerify;
