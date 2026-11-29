"use client";
import { completeTeacherSignup } from "@/api/auth";
import ComboBox from "@/components/ComboBox";
import PasswordInput from "@/components/PasswordInput";
import Spinner from "@/components/Spinner";
import { emailRegex, passwordRegex } from "@/constants/regex";
import { getApiErrorMessage } from "@/helpers/getApiErrorMessage";
import { checkSignupSessionValidity } from "@/helpers/checkSignupSessionValidity";
import { useInitialData } from "@/hooks/useInitialData";
import { useAuthStore } from "@/stores/authStore";
import { ArrowRight, CloudUpload } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

import { REGISTER_ROUTE } from "@/constants/routes";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp", ".pdf"];
const ALLOWED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
];

const RegisterTeacher = () => {
  const [submitting, setSubmitting] = useState(false);
  const [verificationDocument, setVerificationDocument] = useState([]);
  const [documentUpload, setDocumentUpload] = useState(false);
  const [localVerificationDocument, setLocalVerificationDocument] = useState(
    [],
  );

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    getValues,
    formState: { errors },
  } = useForm();

  const router = useRouter();
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);

  const {
    subjects,
    faculties,
    institutes,
    loading: dataLoading,
    error,
  } = useInitialData();

  const isAllowedFile = (file) => {
    const lowerName = file.name.toLowerCase();
    return (
      ALLOWED_MIME_TYPES.includes(file.type) ||
      ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
    );
  };

  const removeVerificationDocument = (indexToRemove) => {
    setDocumentUpload(false);
    setVerificationDocument((prevFiles) =>
      prevFiles.filter((_, index) => index !== indexToRemove),
    );

    setLocalVerificationDocument((prevUrls) => {
      const urlToRemove = prevUrls[indexToRemove];
      if (urlToRemove) {
        URL.revokeObjectURL(urlToRemove);
      }
      return prevUrls.filter((_, index) => index !== indexToRemove);
    });
  };

  const prepareData = (data) => {
    const formData = new FormData();
    formData.append("full_name", data.full_name);
    formData.append("email", data.email);
    formData.append("faculty", data.facultyId);
    formData.append("schools", data.instituteId);
    formData.append("subjects", data.subjectId);
    formData.append("password", data.password);
    formData.append("password_confirm", data.password_confirm);

    if (verificationDocument?.length > 0) {
      verificationDocument.forEach((file) => {
        formData.append("verification_document", file);
      });
    }

    return formData;
  };

  const submitForm = (data) => {
    if (!checkSignupSessionValidity()) {
      useAuthStore.getState().clearAuth();
      router.replace(REGISTER_ROUTE);
      toast.info("Signup Session Expired. Please try again!");
      return;
    }
    setSubmitting(true);
    const input = prepareData(data);

    completeTeacherSignup(input)
      .then((response) => {
        toast.success("Teacher Sign Up Process Completed!");
        setLocalVerificationDocument([]);
        setVerificationDocument([]);
        reset();
        setAuthenticated({
          accessToken: response.data.access,
          refreshToken: response.data.refresh,
          user: response.data.user,
        });
      })
      .catch((error) => {
        toast.error(getApiErrorMessage(error));
        console.log(error);
      })
      .finally(() => setSubmitting(false));
  };

  if (dataLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Spinner className="w-10 h-10 text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-center text-red-500 mt-10">
        Failed to load form data.
      </p>
    );
  }

  return (
    <section className="mx-auto bg-gray-500 rounded-2xl my-4">
      <div className={`w-full max-w-fit bg-white/90 p-8`}>
        {/* Header */}
        <div className="flex flex-col items-center justify-center text-center">
          <h2 className="text-3xl text-primary font-bold">
            Complete your Teacher Profile
          </h2>
          <p className="mt-2 text-body">
            Tell us a bit about yourself so that we could analyze your teaching
            journey
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(submitForm)} className="mt-8 space-y-5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm: gap-x-4 md:grid-cols-4 md:gap-x-4 lg:grid-cols-6 lg:gap-4">
            {/* Full Name  */}
            <div className="col-span-full">
              <label
                htmlFor="full_name"
                className="block text-sm font-medium text-heading mb-2"
              >
                Full Name
              </label>

              <input
                type="text"
                id="full_name"
                placeholder="Full Name"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition-all duration-300
                            focus:border-primary focus:ring-4 focus:ring-primary/20"
                autoComplete="off"
                {...register("full_name", {
                  required: "Full Name is required",
                  minLength: {
                    value: 2,
                    message: "Name must be at least 2 characters",
                  },
                })}
              />
            </div>

            {/* Email */}
            <div className="col-span-full">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-heading mb-2"
              >
                Email
              </label>

              <input
                type="email"
                id="email"
                placeholder="Email"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition-all duration-300 focus:border-primary focus:ring-4 focus:ring-primary/20"
                autoComplete="off"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: emailRegex,
                    message: "Please enter a valid email address",
                  },
                })}
              />
              {errors.email && (
                <p className="text-red-500">{errors.email?.message}</p>
              )}
            </div>

            {/* School or College Name */}
            <div className="col-span-full">
              <label
                htmlFor="instituteName"
                className="block text-sm font-medium text-heading mb-2"
              >
                School or College Name
              </label>

              <ComboBox
                register={register}
                setValue={setValue}
                control={control}
                options={institutes}
                mode="combo"
                nameField="instituteName"
                idField="instituteId"
                placeholder="Select or type your institute"
                validationRules={{ required: "School name is required" }}
              />
              {errors.instituteName && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.instituteName.message}
                </p>
              )}
            </div>

            {/* Subject */}
            <div className="md:col-span-2 lg:col-span-3">
              <label
                htmlFor="subject"
                className="block text-sm font-medium text-heading mb-2"
              >
                Subject
              </label>

              <ComboBox
                control={control}
                setValue={setValue}
                register={register}
                options={subjects}
                mode="dropdown"
                nameField="subjects"
                idField="subjectId"
                placeholder="Select a subject"
                validationRules={{ required: "Subject is required" }}
              />
              {errors.subjects && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.subjects.message}
                </p>
              )}
            </div>

            {/* Faculty / Major */}
            <div className="md:col-span-2 lg:col-span-3">
              <label
                htmlFor="faculty_major"
                className="block text-sm font-medium text-heading mb-2"
              >
                Faculty / Major
              </label>

              <ComboBox
                control={control}
                setValue={setValue}
                register={register}
                options={faculties}
                mode="dropdown"
                nameField="faculty_major"
                idField="facultyId"
                placeholder="Select or type your faculty / major"
                validationRules={{ required: "Faculty is required" }}
              />
              {errors.faculty_major && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.faculty_major.message}
                </p>
              )}
            </div>

            {/* Document Verification Uploads */}
            <div className="col-span-full">
              <p className="block text-sm font-medium text-heading mb-2">
                Document Verification
              </p>

              <label
                htmlFor="verification_document"
                className="group relative flex h-36 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-primary/50 bg-gray-100 transition-all duration-300 hover:border-primary hover:bg-primary/5"
              >
                {!documentUpload && (
                  <>
                    <CloudUpload className="h-10 w-10 text-accent transition group-hover:scale-110" />
                    <h3 className="mt-2 text-md font-semibold text-heading">
                      Upload Document
                    </h3>
                    <p className="mt-2 text-body">
                      Click to browse or drag & drop (less than 5MB)
                    </p>
                    <span className="mt-1 text-sm text-muted">
                      PNG • JPG • JPEG • WEBP • PDF
                    </span>
                  </>
                )}

                <input
                  id="verification_document"
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,.pdf"
                  className="hidden"
                  {...register("verification_document", {
                    required: "Verification document is required",
                    validate: {
                      fileSize: (files) => {
                        const file = files?.[0];
                        if (!file) return true;
                        return (
                          file.size <= MAX_FILE_SIZE ||
                          "File size must not exceed 5 MB."
                        );
                      },
                      fileType: (files) => {
                        const file = files?.[0];
                        if (!file) return true;
                        return (
                          isAllowedFile(file) ||
                          "Only PNG, JPG, JPEG, WebP, or PDF files are allowed."
                        );
                      },
                    },
                    onChange: (event) => {
                      const files = Array.from(event.target.files || []);
                      const file = files[0];

                      if (!file) {
                        setVerificationDocument([]);
                        setDocumentUpload(false);
                        setLocalVerificationDocument([]);
                        return;
                      }

                      if (file.size > MAX_FILE_SIZE || !isAllowedFile(file)) {
                        setLocalVerificationDocument([]);
                        setDocumentUpload(false);
                        return;
                      }

                      setVerificationDocument(files);
                      setDocumentUpload(true);
                      setLocalVerificationDocument(
                        files.map((f) => URL.createObjectURL(f)),
                      );
                    },
                  })}
                />

                {documentUpload && localVerificationDocument.length > 0 && (
                  <>
                    <Image
                      src={localVerificationDocument[0]}
                      alt="Verification document preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />

                    <button
                      type="button"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        removeVerificationDocument(0);
                      }}
                      className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600"
                    >
                      X
                    </button>
                  </>
                )}
              </label>

              {errors.verification_document && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.verification_document.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="md:col-span-2 lg:col-span-3">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-heading mb-2"
              >
                Password
              </label>

              <PasswordInput
                id="password"
                {...register("password", {
                  required: "Password is required",
                  pattern: {
                    value: passwordRegex,
                    message:
                      "Password must be at least 8 characters with one special symbol, uppercase, lowercase and number",
                  },
                })}
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="md:col-span-2 lg:col-span-3">
              <label
                htmlFor="password_confirm"
                className="block text-sm font-medium text-heading mb-2"
              >
                Confirm Password
              </label>

              <PasswordInput
                id="password_confirm"
                placeholder="Enter your confirm password"
                {...register("password_confirm", {
                  validate: (value) =>
                    value === getValues("password") || "Passwords do not match",
                })}
              />
              {errors.password_confirm && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.password_confirm.message}
                </p>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="relative flex items-center">
            <div className="grow border-t border-slate-400"></div>
          </div>

          {/* Terms and Conditions */}
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-body">
              <input type="checkbox" className="accent-primary" required />
              By clicking continue, you agree to our Terms & Privacy Policy
            </label>
          </div>

          {/* Complete Teacher Profile Button */}
          <button
            type="submit"
            className="relative w-full rounded-xl bg-primary py-2 font-semibold text-white shadow-lg transition-all duration-300 hover:bg-primary-hover hover:shadow-xl hover:-translate-y-1 active:translate-y-0 disabled:opacity-80"
            disabled={submitting}
          >
            <span className="flex items-center justify-center gap-4">
              Complete Profile <ArrowRight size={30} />
            </span>
            {submitting && (
              <Spinner className="absolute top-2.5 right-5 w-7! h-7!" />
            )}
          </button>
        </form>
      </div>
    </section>
  );
};

export default RegisterTeacher;
