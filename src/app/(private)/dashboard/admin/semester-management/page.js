"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  BookOpen,
  Loader2,
  Pencil,
  Plus,
  X,
  Search,
  Filter,
  RotateCcw,
} from "lucide-react";

import Pagination from "@/components/Pagination";
import { toast } from "react-toastify";

import {
  createSemester,
  getSemesterList,
  updateSemester,
  getClassLevelList,
} from "@/api/academics";

import { getApiErrorMessage } from "@/helpers/getApiErrorMessage";
import { getFormattedDateforDisplay } from "@/helpers/getDateUtilities";
import { useInitialData } from "@/hooks/useInitialData";

const PAGE_SIZE = 10;

const selectClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/10";

const initialFormData = {
  name: "",
  faculty: "",
  class_level: "",
  created_at: "",
  updated_at: "",
};

const SemesterManagementPage = () => {
  const { faculties, classLevels } = useInitialData();

  // Semester data
  const [semesters, setSemesters] = useState([]);
  const [totalCount, setTotalCount] = useState(0);

  // Pagination and loading
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refresh, setRefresh] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [facultyFilter, setFacultyFilter] = useState("");
  const [classLevelFilter, setClassLevelFilter] = useState("");

  // Class level data for modal
  const [filteredClassLevels, setFilteredClassLevels] = useState([]);
  const [classLevelLoading, setClassLevelLoading] = useState(false);

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [selectedSemester, setSelectedSemester] = useState(null);
  const [pendingClassLevel, setPendingClassLevel] = useState(null);

  // React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: initialFormData,
  });

  const selectedFaculty = useWatch({
    control,
    name: "faculty",
  });

  const isEditing = Boolean(selectedSemester);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch semesters with backend filters
  useEffect(() => {
    let isMounted = true;

    const fetchSemesters = async () => {
      try {
        setLoading(true);

        const response = await getSemesterList({
          page: currentPage,
          search: debouncedSearch,
          faculty: facultyFilter,
          class_level: classLevelFilter,
        });

        if (!isMounted) return;

        const responseData = response.data;

        const data = Array.isArray(responseData)
          ? responseData
          : responseData.results || [];

        setSemesters(data);
        setTotalCount(responseData.count ?? data.length);
      } catch (error) {
        if (isMounted) {
          toast.error(getApiErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchSemesters();

    return () => {
      isMounted = false;
    };
  }, [currentPage, debouncedSearch, facultyFilter, classLevelFilter, refresh]);

  // Fetch class levels according to modal faculty
  useEffect(() => {
    let isMounted = true;

    const fetchClassLevels = async () => {
      if (!selectedFaculty || !showModal) {
        setFilteredClassLevels([]);
        setClassLevelLoading(false);
        return;
      }

      try {
        setClassLevelLoading(true);

        // Fetch all class levels belonging to the selected faculty.
        const response = await getClassLevelList({
          board: selectedFaculty,
        });

        if (!isMounted) return;

        const responseData = response.data;

        const data = Array.isArray(responseData)
          ? responseData
          : responseData.results || [];

        setFilteredClassLevels(data);

        // Populate the existing class level when editing.
        if (pendingClassLevel !== null) {
          const matchedLevel = data.find(
            (level) => String(level.id) === String(pendingClassLevel),
          );

          setValue("class_level", matchedLevel ? String(matchedLevel.id) : "", {
            shouldValidate: true,
          });
        }
      } catch (error) {
        if (isMounted) {
          setFilteredClassLevels([]);
          toast.error(getApiErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setClassLevelLoading(false);
        }
      }
    };

    fetchClassLevels();

    return () => {
      isMounted = false;
    };
  }, [selectedFaculty, showModal, pendingClassLevel, setValue]);
  // Pagination
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  // Filter handlers
  const handleFacultyFilter = (value) => {
    setFacultyFilter(value);
    setCurrentPage(1);
  };

  const handleClassLevelFilter = (value) => {
    setClassLevelFilter(value);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setFacultyFilter("");
    setClassLevelFilter("");
    setCurrentPage(1);
  };
  // Open Add Semester modal
  const handleAddSemester = () => {
    setSelectedSemester(null);
    setPendingClassLevel(null);

    reset(initialFormData);
    setFilteredClassLevels([]);

    setShowModal(true);
  };
  // Open Update Semester modal
  const handleEditSemester = (semester) => {
    setSelectedSemester(semester);

    const facultyId =
      semester.faculty ||
      faculties.find((faculty) => faculty.name === semester.faculty_name)?.id ||
      "";

    // Store class level before fetching its dropdown options.
    setPendingClassLevel(semester.class_level);

    reset({
      name: semester.name || "",
      faculty: facultyId ? String(facultyId) : "",
      class_level: "",
      created_at: getFormattedDateforDisplay(semester.created_at),
      updated_at: getFormattedDateforDisplay(semester.updated_at),
    });

    setFilteredClassLevels([]);
    setShowModal(true);
  };
  // Close modal
  const handleCloseModal = () => {
    if (saving) return;

    setShowModal(false);
    setSelectedSemester(null);
    setPendingClassLevel(null);

    reset(initialFormData);
    setFilteredClassLevels([]);
  };
  // Create or update semester
  const onSubmit = async (data) => {
    const payload = {
      name: data.name.trim(),
      class_level: data.class_level,
    };

    try {
      setSaving(true);

      if (isEditing) {
        await updateSemester(selectedSemester.id, payload);

        toast.success("Semester updated successfully!");
      } else {
        await createSemester(payload);

        toast.success("Semester created successfully!");
      }

      handleCloseAfterSave();

      setRefresh((prev) => !prev);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleCloseAfterSave = () => {
    setShowModal(false);
    setSelectedSemester(null);
    setPendingClassLevel(null);

    reset(initialFormData);
    setFilteredClassLevels([]);
  };
  // Faculty registration
  const facultyRegistration = register("faculty", {
    required: "Please select a board type.",
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading">
            Semester Management
          </h1>

          <p className="mt-1 text-sm text-body">
            Manage semesters in your elearning platform.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddSemester}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          <Plus size={18} />
          Add Semester
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-card p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={18} className="text-primary" />

          <h2 className="font-semibold text-heading">Filter Semesters</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {/* Search */}
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">
              Search
            </label>

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search semester..."
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

          {/* Faculty Filter */}
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">
              Board / University
            </label>

            <select
              value={facultyFilter}
              onChange={(e) => handleFacultyFilter(e.target.value)}
              className={selectClass}
            >
              <option value="">All Boards / Universities</option>

              {faculties.map((faculty) => (
                <option key={faculty.id} value={faculty.id}>
                  {faculty.name}
                </option>
              ))}
            </select>
          </div>

          {/* Class Level Filter */}
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">
              Class Level
            </label>

            <select
              value={classLevelFilter}
              onChange={(e) => handleClassLevelFilter(e.target.value)}
              className={selectClass}
            >
              <option value="">All Class Levels</option>

              {classLevels.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.name}
                </option>
              ))}
            </select>
          </div>

          {/* Clear Filters */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={handleClearFilters}
              disabled={
                !search &&
                !debouncedSearch &&
                !facultyFilter &&
                !classLevelFilter
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-body transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={16} />
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results Information */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-body">
          Showing{" "}
          <span className="font-semibold text-heading">{semesters.length}</span>{" "}
          of <span className="font-semibold text-heading">{totalCount}</span>{" "}
          semesters
        </p>
      </div>

      {/* Semester Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-card shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-heading">Available Semesters</h2>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="animate-spin text-primary" size={30} />

            <p className="mt-3 text-sm text-muted">Loading semesters...</p>
          </div>
        ) : semesters.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <BookOpen size={40} className="text-muted" />

            <h3 className="mt-3 font-semibold text-heading">
              No Semesters Found
            </h3>

            <p className="mt-1 text-sm text-body">
              {search || facultyFilter || classLevelFilter
                ? "Try adjusting your filters."
                : "Try adding a new semester."}
            </p>

            {search || facultyFilter || classLevelFilter ? (
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-body hover:bg-slate-50"
              >
                <RotateCcw size={15} />
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAddSemester}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover"
              >
                <Plus size={16} />
                Add Semester
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-187.5 text-left text-sm">
              <thead className="bg-background text-muted">
                <tr>
                  <th className="px-5 py-4 font-medium">Name</th>

                  <th className="px-5 py-4 font-medium">Class Level</th>

                  <th className="px-5 py-4 font-medium">Board Name</th>

                  <th className="px-5 py-4 font-medium">Created At</th>

                  <th className="px-5 py-4 font-medium">Updated At</th>

                  <th className="px-5 py-4 text-right font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {semesters.map((semester) => (
                  <tr
                    key={semester.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <span className="font-semibold text-heading">
                        {semester.name}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-body">
                      {semester.class_level_name || semester.class_level}
                    </td>

                    <td className="px-5 py-4 text-body">
                      {semester.faculty_name}
                    </td>

                    <td className="px-5 py-4 text-body">
                      {getFormattedDateforDisplay(semester.created_at)}
                    </td>

                    <td className="px-5 py-4 text-body">
                      {getFormattedDateforDisplay(semester.updated_at)}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleEditSemester(semester)}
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
      {!loading && semesters.length > 0 && totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}

      {/* Add / Update Semester Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-heading">
                  {isEditing ? "Update Semester" : "Add New Semester"}
                </h2>

                <p className="mt-1 text-xs text-muted">
                  {isEditing
                    ? "Update the semester information below."
                    : "Enter the details to create a new semester."}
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

            {/* React Hook Form */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5 p-5 sm:p-6"
            >
              {/* Semester Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-heading">
                  Semester Name <span className="text-error">*</span>
                </label>

                <input
                  type="text"
                  placeholder="Semester Name"
                  {...register("name", {
                    required: "Semester name is required.",
                    validate: (value) =>
                      value.trim() !== "" || "Semester name cannot be empty.",
                  })}
                  className={inputClass}
                />

                {errors.name && (
                  <p className="mt-1 text-xs text-error">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Board / University Type */}
              <div>
                <label className="mb-2 block text-sm font-medium text-heading">
                  Board / University Type <span className="text-error">*</span>
                </label>

                <select
                  {...facultyRegistration}
                  onChange={(event) => {
                    facultyRegistration.onChange(event);

                    // Reset the previous class level when faculty changes.
                    setPendingClassLevel(null);

                    setValue("class_level", "", {
                      shouldValidate: true,
                    });

                    setFilteredClassLevels([]);
                  }}
                  className={selectClass}
                >
                  <option value="">Select Board / University</option>

                  {faculties.map((faculty) => (
                    <option key={faculty.id} value={faculty.id}>
                      {faculty.name}
                    </option>
                  ))}
                </select>

                {errors.faculty && (
                  <p className="mt-1 text-xs text-error">
                    {errors.faculty.message}
                  </p>
                )}
              </div>

              {/* Class Level Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-heading">
                  Class Level Name <span className="text-error">*</span>
                </label>

                <select
                  {...register("class_level", {
                    required: "Please select a class level.",
                  })}
                  disabled={!selectedFaculty || classLevelLoading}
                  className={`${selectClass} disabled:cursor-not-allowed disabled:bg-slate-100`}
                >
                  <option value="">
                    {!selectedFaculty
                      ? "Select board first"
                      : classLevelLoading
                        ? "Loading class levels..."
                        : "Select Class Level"}
                  </option>

                  {filteredClassLevels.map((level) => (
                    <option key={level.id} value={level.id}>
                      {level.name}
                    </option>
                  ))}
                </select>

                {errors.class_level && (
                  <p className="mt-1 text-xs text-error">
                    {errors.class_level.message}
                  </p>
                )}
              </div>

              {/* Created At and Updated At */}
              {isEditing && (
                <div>
                  <div className="mb-3">
                    <label className="mb-2 block text-sm font-medium text-heading">
                      Created At
                    </label>

                    <input
                      type="text"
                      disabled
                      placeholder="Semester Created At"
                      {...register("created_at")}
                      className={`${inputClass} text-gray-500`}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-heading">
                      Updated At
                    </label>

                    <input
                      type="text"
                      disabled
                      placeholder="Semester Updated At"
                      {...register("updated_at")}
                      className={`${inputClass} text-gray-500`}
                    />
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-body transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || classLevelLoading}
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

                      {isEditing ? "Update Semester" : "Create Semester"}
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

export default SemesterManagementPage;
