"use client";
import { getAuthUserDetails, login } from "@/api/auth";
import PasswordInput from "@/components/PasswordInput";
import Spinner from "@/components/Spinner";
import { FORGOT_PASSWORD_ROUTE, REGISTER_ROUTE } from "@/constants/routes";
import { useAuthStore } from "@/stores/authStore";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

const LoginPage = () => {
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit } = useForm();

  const submitForm = async (data) => {
    setLoading(true);
    try {
      const response = await login({
        phone_number: data.phone_number,
        password: data.password,
      });

      const accessToken = response.data.access;
      const refreshToken = response.data.refresh;

      useAuthStore.setState({ accessToken });

      const user = await getAuthUserDetails();
      console.log(user.data);

      setAuthenticated({
        accessToken: accessToken,
        refreshToken: refreshToken,
        user: user.data,
      });
      toast.success("Login Successful");
    } catch (error) {
      const errorData = error.response?.data;

      // * The API can answer with `detail`, `message`, field errors or a
      // * plain string, so always fall back to a readable message instead
      // * of rendering "undefined" in the toast.
      const message =
        (typeof errorData === "string" && errorData) ||
        errorData?.detail ||
        errorData?.message ||
        errorData?.non_field_errors?.[0] ||
        "Unable to log in. Please check your phone number and password.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto bg-gray-500 rounded-2xl my-4 overflow-hidden">
      <div className="w-full max-w-md bg-white/90 p-8">
        {/* Header */}
        <div className="flex flex-col items-center justify-center text-center">
          <h2 className="text-3xl font-bold text-heading">Welcome Back</h2>

          <p className="mt-2 text-body">
            Login to continue with your Learning Journey
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(submitForm)} className="mt-8 space-y-5">
          {/* Phone */}
          <div>
            <label
              htmlFor="phone_number"
              className="block text-sm font-medium text-heading mb-2"
            >
              Phone Number
            </label>

            <input
              type="phone"
              id="phone_number"
              placeholder="Enter your phone number"
              maxLength={10}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition-all duration-300 focus:border-primary focus:ring-4 focus:ring-primary/20"
              required
              autoComplete="off"
              {...register("phone_number")}
            />
          </div>
          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-heading mb-2"
            >
              Password
            </label>

            <PasswordInput id="password" {...register("password")} />
          </div>

          {/* Terms and Conditions */}
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-body">
              <input type="checkbox" className="accent-primary" />
              Remember Me
            </label>

            <Link
              href={FORGOT_PASSWORD_ROUTE}
              className="text-primary hover:text-primary-hover font-medium"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="relative w-full rounded-xl bg-primary py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:bg-primary-hover hover:shadow-xl hover:-translate-y-1 active:translate-y-0 disabled:opacity-80"
            disabled={loading}
          >
            Login{" "}
            {loading && (
              <Spinner className="absolute top-2.5 right-5 w-7! h-7!" />
            )}
          </button>

          {/* Divider */}
          <div className="relative flex items-center">
            <div className="grow border-t border-slate-300"></div>

            <span className="mx-4 text-sm text-muted bg-white px-2">OR</span>

            <div className="grow border-t border-slate-300"></div>
          </div>

          {/* Signup */}
          <p className="text-center text-sm text-body">
            Don&apos;t have an account? &nbsp;
            <Link
              href={REGISTER_ROUTE}
              className="text-sm font-semibold text-primary hover:text-primary-hover"
            >
              Sign Up
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
};

export default LoginPage;
