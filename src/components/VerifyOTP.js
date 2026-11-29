"use client";

import { getApiErrorMessage } from "@/helpers/getApiErrorMessage";
import { resendOTPCode, verifyOTP } from "@/api/auth";
import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

const VerifyOTP = ({ verifyData, onSuccess, onResend }) => {
  const [resending, setResending] = useState(false);
  const [otp, setOtp] = useState(new Array(6).fill(""));

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      otp: "",
    },
  });

  const inputRefs = useRef([]);

  const handleChange = (element, index) => {
    // Only allow numbers
    if (!/^\d?$/.test(element.value)) return;

    const newOtp = [...otp];
    newOtp[index] = element.value;

    setOtp(newOtp);

    setValue("otp", newOtp.join(""), {
      shouldValidate: true,
    });

    // Auto-focus ext input field if a digit is entered
    if (element.value !== "" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event, index) => {
    event.preventDefault();
    const digits = event.clipboardData.getData("text").replace(/\s/g, "");
    if (!/^\d+$/.test(digits)) return;

    const startIndex = digits.length >= 6 ? 0 : index;
    const pastedDigits = digits.slice(0, 6 - startIndex).split("");
    const newOtp = [...otp];
    pastedDigits.forEach((digit, offset) => {
      newOtp[startIndex + offset] = digit;
    });
    setOtp(newOtp);
    setValue("otp", newOtp.join(""), { shouldValidate: true });
    inputRefs.current[Math.min(startIndex + pastedDigits.length, 5)]?.focus();
  };

  const handleKeyDown = (e, index) => {
    // Auto-focus previous input field on Backspace if curret field is empty
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const submitOTP = async (data) => {
    try {
      const response = await verifyOTP({ ...verifyData, otp: data.otp });
      onSuccess(response.data);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to verify the code. Please try again."));
    }
  };

  const resendOTP = async () => {
    if (resending || isSubmitting) return;
    setResending(true);
    try {
      const response = onResend
        ? await onResend()
        : await resendOTPCode({ phone_number: verifyData.phone_number });
      setOtp(new Array(6).fill(""));
      setValue("otp", "");
      inputRefs.current[0]?.focus();
      toast.success(response.data?.message || "Code sent successfully.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to resend the code. Please try again."));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="bg-white shadow-2xl p-8 w-full max-w-sm md:max-w-md rounded-sm">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-6 text-[#4a4a4a]">
        <h2 className="text-md md:text-lg">Verify OTP</h2>

        <button
          type="button"
          onClick={resendOTP}
          disabled={resending || isSubmitting}
          className="px-4 ml-4 py-2 text-md md:text-lg text-primary transition-colors hover:text-white hover:bg-primary rounded-xl"
        >
          Resend code
        </button>
      </div>

      <form onSubmit={handleSubmit(submitOTP)}>
        <input
          type="hidden"
          {...register("otp", {
            required: "OTP is required",
            minLength: {
              value: 6,
              message: "Please enter all 6 digits",
            },
          })}
        />

        {/* OTP Input Boxes */}
        <div className="flex justify-center items-center gap-1.5 md:gap-2 mb-4 md:mb-6">
          {otp.map((value, index) => (
            <React.Fragment key={index}>
              <input
                disabled={resending || isSubmitting}
                type="text"
                inputMode="numeric"
                aria-label={`OTP digit ${index + 1}`}
                maxLength={1}
                className="w-6 h-6 md:w-10 md:h-10 text-center text-sm md:text-md font-medium bg-white border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-hover"
                value={value}
                onChange={(e) => handleChange(e.target, index)}
                onPaste={(e) => handlePaste(e, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                ref={(ref) => (inputRefs.current[index] = ref)}
              />

              {index < 5 && (
                <span className="text-[#4a4a4a] text-sm md:text-xl font-light">
                  –
                </span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Display validation errors */}
        <div className="h-6 mb-4 text-center">
          {errors.otp && (
            <span className="text-red-500 text-sm">{errors.otp.message}</span>
          )}
        </div>

        {/* Instructions */}
        <p className="text-center text-gray-800 text-sm md:text-lg mb-6 md:mb-8">
          Enter the 6 Digit OTP you received on your phone
        </p>

        {/* Submit Button */}
        <div className="flex justify-center">
          <button
            type="submit"
            disabled={resending || isSubmitting}
            className="bg-primary text-white text-sm md:text-lg font-medium px-8 py-2 rounded-lg shadow-md hover:bg-primary-hover transition-colors"
          >
            Verify OTP
          </button>
        </div>
      </form>
    </div>
  );
};

export default VerifyOTP;
