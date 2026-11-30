"use client";

import { changePassword } from "@/api/auth";
import PasswordInput from "@/components/PasswordInput";
import { passwordRegex } from "@/constants/regex";
import { getApiErrorMessage } from "@/helpers/getApiErrorMessage";
import { KeyRound, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

const ChangePassword = () => {
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const payload = {
        old_password: data.current_password,
        new_password: data.new_password,
        confirm_password: data.confirm_password,
      };

      const response = await changePassword(payload);

      toast.success(
        response?.data?.message || "Password changed successfully!",
      );

      reset();
    } catch (error) {
      getApiErrorMessage(error.response?.data);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="rounded-2xl border border-slate-200 bg-card p-5 shadow-sm sm:p-8">
        {/* Header */}
        <div className="mb-7 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-heading">Change Password</h2>
            <p className="mt-1 text-sm text-body">
              Update your password to keep your account secure.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Current Password */}
          <div>
            <label
              htmlFor="current_password"
              className="block text-sm font-medium text-heading mb-2"
            >
              Current Password
            </label>

            <PasswordInput
              id="current_password"
              placeholder="Enter your current password"
              {...register("current_password")}
            />
          </div>

          {/* New Password */}
          <div>
            <label
              htmlFor="new_password"
              className="block text-sm font-medium text-heading mb-2"
            >
              New Password
            </label>

            <PasswordInput
              id="new_password"
              placeholder="Enter new password"
              {...register("new_password", {
                pattern: {
                  value: passwordRegex,
                  message: "Please follow the below guidance.",
                },
              })}
            />
            {errors.new_password && (
              <p className="mt-1 text-sm text-red-500">
                {errors.new_password.message}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirm_password"
              className="block text-sm font-medium text-heading mb-2"
            >
              Confirm Password
            </label>

            <PasswordInput
              id="confirm_password"
              placeholder="Enter confirm password"
              {...register("confirm_password", {
                validate: (value) =>
                  value === getValues("new_password") ||
                  "Passwords do not match.",
              })}
            />
            {errors.confirm_password && (
              <p className="mt-1 text-sm text-red-500">
                {errors.confirm_password.message}
              </p>
            )}
          </div>

          {/* Password guidance */}
          <div className="rounded-xl bg-background p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-heading">
              <KeyRound size={17} className="text-primary" />
              Password guidelines
            </div>

            <ul className="mt-2 space-y-1 text-xs text-body">
              <li>• Use at least 8 characters.</li>
              <li>• Avoid using your previous password.</li>
              <li>• Use a combination of letters, numbers, and symbols.</li>
            </ul>
          </div>

          {/* Submit */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
