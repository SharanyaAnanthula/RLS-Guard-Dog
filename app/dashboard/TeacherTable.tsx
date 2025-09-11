"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Student = {
  id: string;
  name: string;
  email: string;
  rls_status: string; // "allowed" | "blocked"
};

export default function TeacherTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("students").select("*");
    if (error) {
      console.error(error.message);
    } else {
      setStudents(data || []);
    }
    setLoading(false);
  };

  const toggleRLS = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "allowed" ? "blocked" : "allowed";

    const { error } = await supabase
      .from("students")
      .update({ rls_status: newStatus })
      .eq("id", id);

    if (error) {
      console.error(error.message);
    } else {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, rls_status: newStatus } : s
        )
      );
    }
  };

  if (loading) return <p>Loading students...</p>;

  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden">
      <table className="w-full border-collapse">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-3 text-left">Name</th>
            <th className="p-3 text-left">Email</th>
            <th className="p-3 text-center">RLS Status</th>
            <th className="p-3 text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr
              key={student.id}
              className="border-t hover:bg-gray-50 transition"
            >
              <td className="p-3">{student.name}</td>
              <td className="p-3">{student.email}</td>
              <td
                className={`p-3 text-center font-semibold ${
                  student.rls_status === "allowed"
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {student.rls_status}
              </td>
              <td className="p-3 text-center">
                <button
                  onClick={() => toggleRLS(student.id, student.rls_status)}
                  className={`px-4 py-2 rounded-md text-white ${
                    student.rls_status === "allowed"
                      ? "bg-red-500 hover:bg-red-600"
                      : "bg-green-500 hover:bg-green-600"
                  }`}
                >
                  {student.rls_status === "allowed" ? "Block" : "Allow"}
                </button>
              </td>
            </tr>
          ))}
          {students.length === 0 && (
            <tr>
              <td colSpan={4} className="p-4 text-center text-gray-500">
                No students found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
