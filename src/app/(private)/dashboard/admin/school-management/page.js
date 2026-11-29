"use client";

import { BookOpen, Loader2, Pencil, Plus, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import Pagination from "@/components/Pagination";
import { toast } from "react-toastify";

import { createSchool, getSchoolList, updateSchool } from "@/api/academics";

const PAGE_SIZE = 10;

const initialFormData = {
  name: "",
  address: "",
  school_type: "",
  is_verified: "",
  created_by_name: "",
};

// Get a useful error message from the backend
const getErrorMessage = (error) => {
  const data = error.response?.data;

  if (data?.detail) return data.detail;
  if (data?.message) return data.message;

  // Handle Django field validation errors
  if (data && typeof data === "object") {
    const firstError = Object.values(data)[0];

    if (Array.isArray(firstError)) {
      return firstError[0];
    }

    if (typeof firstError === "string") {
      return firstError;
    }
  }

  return "Something went wrong. Please try again.";
};

const SchoolManagementPage = () => {
  // School data
  const [schools, setSchools] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [refresh, setRefresh] = useState(false);

  // Search and filters
  const [search, setSearch] = useState("");
  const [schoolTypeFilter, setSchoolTypeFilter] = useState("all");
  const [verifiedFilter, setVerifiedFilter] = useState("all");

  // Pagination and loading
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState(null);

  const isEditing = Boolean(selectedSchool);

  // React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: initialFormData,
  });

  // Common select styling
  const selectClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";

  // Fetch schools with filters
  useEffect(() => {
    let isMounted = true;

    const fetchSchools = async () => {
      try {
        setLoading(true);

        const response = await getSchoolList({
          page: currentPage,
          search,
          school_type: schoolTypeFilter === "all" ? "" : schoolTypeFilter,
          is_verified: verifiedFilter === "all" ? "" : verifiedFilter,
        });

        if (!isMounted) return;

        // Supports paginated and non-paginated responses
        const responseData = response.data;

        const data = Array.isArray(responseData)
          ? responseData
          : responseData.results || [];

        setSchools(data);
        setTotalCount(responseData.count ?? data.length);
      } catch (error) {
        console.error("Fetch schools error:", error);

        if (isMounted) {
          toast.error(getErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchSchools();

    return () => {
      isMounted = false;
    };
  }, [
    currentPage,
    search,
    schoolTypeFilter,
    verifiedFilter,
    selectedSchool,
    refresh,
  ]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  // Open Add School modal
  const handleAddSchool = () => {
    setSelectedSchool(null);
    reset(initialFormData);
    setShowModal(true);
  };

  // Open Update School modal
  const handleEditSchool = (school) => {
    setSelectedSchool(school);

    reset({
      name: school.name || "",
      address: school.address || "",
      school_type: school.school_type || "",
      is_verified: school.is_verified || "",
      created_by_name: school.created_by_name || "",
    });

    setShowModal(true);
  };

  // Close modal
  const handleCloseModal = () => {
    if (saving) return;

    setShowModal(false);
    setSelectedSchool(null);
    reset(initialFormData);
  };

  // Create or update school
  const onSubmit = async (data) => {
    const payload = {
      name: data.name.trim(),
      address: data.address.trim(),
      school_type: data.school_type,
      ...(isEditing && { is_verified: data.is_verified }),
    };
    console.log(payload);

    try {
      setSaving(true);

      if (isEditing) {
        await updateSchool(selectedSchool.id, payload);
        toast.success("School updated successfully!");
      } else {
        await createSchool(payload);
        toast.success("School created successfully!");
      }

      // Close modal and reset form after successful submission
      setShowModal(false);
      setSelectedSchool(null);
      reset(initialFormData);
      setRefresh((prev) => !prev);
    } catch (error) {
      console.error("School save error:", error);
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading">School Management</h1>

          <p className="mt-1 text-sm text-body">
            Manage schools in your elearing platform.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddSchool}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          <Plus size={18} />
          Add School
        </button>
      </div>

      {/* Search and Filters */}
      <div className="rounded-2xl border border-slate-200 bg-card p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search */}
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search schools..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>

          {/* School Type Filter */}
          <select
            value={schoolTypeFilter}
            onChange={(e) => {
              setSchoolTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className={selectClass}
          >
            <option value="all">All Schools</option>
            <option value="School">School</option>
            <option value="College">College</option>
            <option value="University">University</option>
          </select>

          {/* Verified Filter */}
          <select
            value={verifiedFilter}
            onChange={(e) => {
              setVerifiedFilter(e.target.value);
              setCurrentPage(1);
            }}
            className={selectClass}
          >
            <option value="all">All Status</option>
            <option value="true">Verified</option>
            <option value="false">Unverified</option>
          </select>
        </div>
      </div>

      {/* Results Information */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-body">
          Showing{" "}
          <span className="font-semibold text-heading">{schools.length}</span>{" "}
          of <span className="font-semibold text-heading">{totalCount}</span>{" "}
          schools
        </p>
      </div>

      {/* School Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-card shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-heading">Available Schools</h2>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="animate-spin text-primary" size={30} />

            <p className="mt-3 text-sm text-muted">Loading schools...</p>
          </div>
        ) : schools.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <BookOpen size={40} className="text-muted" />

            <h3 className="mt-3 font-semibold text-heading">
              No schools found
            </h3>

            <p className="mt-1 text-sm text-body">
              Try changing your filters or add a new school.
            </p>

            <button
              type="button"
              onClick={handleAddSchool}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover"
            >
              <Plus size={16} />
              Add School
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-187.5 text-left text-sm">
              <thead className="bg-background text-muted">
                <tr>
                  <th className="px-5 py-4 font-medium">School</th>

                  <th className="px-5 py-4 font-medium">Address</th>

                  <th className="px-5 py-4 font-medium">School Type</th>

                  <th className="px-5 py-4 font-medium">Status</th>

                  <th className="px-5 py-4 font-medium">Created By</th>

                  <th className="px-5 py-4 text-right font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {schools.map((school) => (
                  <tr key={school.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <span className="font-semibold text-heading">
                        {school.name}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-body">{school.address}</td>

                    <td className="px-5 py-4 text-body">
                      {school.school_type}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                          school.is_verified
                            ? "bg-green-50 text-green-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            school.is_verified ? "bg-green-600" : "bg-amber-600"
                          }`}
                        />

                        {school.is_verified_display}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-body">
                      {school.created_by_name}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleEditSchool(school)}
                        className="inline-flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
                      >
                        <Pencil size={14} />
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && schools.length > 0 && totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}

      {/* Add / Update School Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-heading">
                  {isEditing ? "Update School" : "Add New School"}
                </h2>

                <p className="mt-1 text-xs text-muted">
                  {isEditing
                    ? "Update the school information below."
                    : "Enter the details to create a new school."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-heading disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5 p-5 sm:p-6"
            >
              {/* School Name */}
              <div>
                <label className="mb-1 block text-sm font-medium text-heading">
                  School Name <span className="text-error">*</span>
                </label>

                <input
                  type="text"
                  placeholder="e.g. Tribhuvan University"
                  {...register("name", {
                    required: "School name is required.",
                    validate: (value) =>
                      value.trim() !== "" || "School name cannot be empty.",
                  })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                />

                {errors.name && (
                  <p className="mt-1 text-xs text-error">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* School Address */}
              <div>
                <label className="mb-1 block text-sm font-medium text-heading">
                  Address <span className="text-error">*</span>
                </label>

                <input
                  type="text"
                  placeholder="e.g. Kathmandu"
                  {...register("address", {
                    required: "School address is required.",
                    validate: (value) =>
                      value.trim() !== "" || "School address cannot be empty.",
                  })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                />

                {errors.address && (
                  <p className="mt-1 text-xs text-error">
                    {errors.address.message}
                  </p>
                )}
              </div>

              {/* School Type */}
              <div>
                <label className="mb-1 block text-sm font-medium text-heading">
                  School Type <span className="text-error">*</span>
                </label>

                <select
                  {...register("school_type", {
                    required: "Please select a type.",
                  })}
                  className={`${selectClass}`}
                >
                  <option value="">Select Type</option>
                  <option value="School">School</option>
                  <option value="College">College</option>
                  <option value="University">University</option>
                </select>

                {errors.school_type && (
                  <p className="mt-1 text-xs text-error">
                    {errors.school_type.message}
                  </p>
                )}
              </div>

              {/* Created By */}
              {isEditing && (
                <>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-heading">
                      Created By
                    </label>

                    <input
                      type="text"
                      placeholder="e.g. John Doe"
                      disabled={isEditing}
                      {...register("created_by_name")}
                      className={`${isEditing ? "cursor-not-allowed text-gray-400" : ""} w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10`}
                    />

                    {errors.created_by_name && (
                      <p className="mt-1 text-xs text-error">
                        {errors.created_by_name.message}
                      </p>
                    )}
                  </div>

                  {/* Verify Status */}
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-4">
                    <div>
                      <p className="text-sm font-semibold text-heading">
                        Verify Status
                      </p>

                      <p className="mt-1 text-xs text-muted">
                        Verify or unverify this school.
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      {...register("is_verified")}
                      className="h-5 w-5 cursor-pointer accent-primary"
                    />
                  </label>
                </>
              )}

              {/* Modal Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 text-sm font-medium text-body transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      {isEditing ? <Pencil size={16} /> : <Plus size={17} />}

                      {isEditing ? "Update School" : "Create School"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchoolManagementPage;
