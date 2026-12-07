import {
  getClassLevelList,
  getFacultyList,
  getSchoolList,
  getSemesterList,
  getSubjectList,
} from "@/api/academics";
import { useState, useEffect } from "react";

// Dropdown options must include every page of the lookup lists.
const getAllOptions = async (getList) => {
  const options = [];
  let page = 1;

  while (true) {
    const { data } = await getList({ page });
    if (Array.isArray(data)) return data;

    options.push(...(data.results || []));
    if (!data.next) return options;
    page += 1;
  }
};

export const useInitialData = () => {
  const [subjects, setSubjects] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [institutes, setInstitutes] = useState([]);
  const [classLevels, setClassLevels] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [
          subjectsListResponse,
          schoolsListResponse,
          facultiesListResponse,
          classLevelsListResponse,
          semesterListResponse,
        ] = await Promise.all([
          getAllOptions(getSubjectList),
          getAllOptions(getSchoolList),
          getAllOptions(getFacultyList),
          getAllOptions(getClassLevelList),
          getAllOptions(getSemesterList),
        ]);

        setSubjects(subjectsListResponse);
        setFaculties(facultiesListResponse);
        setInstitutes(schoolsListResponse);
        setClassLevels(classLevelsListResponse);
        setSemesters(semesterListResponse);
      } catch (err) {
        setError(err);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return {
    subjects,
    faculties,
    institutes,
    classLevels,
    semesters,
    loading,
    error,
  };
};
