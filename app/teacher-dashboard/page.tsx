"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/lib/useAuth";
import Navbar from "@/components/Navbar";

interface ProgressRow {
  id: string;
  user_id: string;
  progress_data: string;
  created_at?: string;
}

interface ClassroomRow {
  id: string;
  user_id: string;
  classroom_data: string;
  created_at?: string;
}

export default function TeacherDashboard() {
  const { session, loading } = useAuth();
  const [progressRows, setProgressRows] = useState<ProgressRow[]>([]);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);
  const [editRow, setEditRow] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [classroomRows, setClassroomRows] = useState<ClassroomRow[]>([]);
  const [newClassroom, setNewClassroom] = useState("");

  useEffect(() => {
    if (session) {
      // Fetch user role
      supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single()
        .then(({ data }) => {
          setUserRole(data?.role || null);
          setRoleLoading(false);
        });
      loadProgress();
      loadClassroom();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  async function loadProgress() {
    if (!session) return;
    const { data, error } = await supabase
      .from("progress")
      .select("id, user_id, progress_data")
      .order("user_id", { ascending: true });
    if (error) console.error(error);
    else setProgressRows((data as ProgressRow[]) || []);
  }

  async function loadClassroom() {
    if (!session) return;
    const { data, error } = await supabase
      .from("classroom")
      .select("id, user_id, classroom_data, created_at")
      .order("created_at", { ascending: false });
    if (error) console.error(error);
    else setClassroomRows((data as ClassroomRow[]) || []);
  }

  async function handleEdit(row: ProgressRow) {
    setEditRow(row.id);
    setEditValue(row.progress_data);
  }

  async function handleSave(row: ProgressRow) {
    const { error } = await supabase
      .from("progress")
      .update({ progress_data: editValue })
      .eq("id", row.id);
    if (error) alert(error.message);
    setEditRow(null);
    setEditValue("");
    loadProgress();
  }

  async function addClassroom(e: React.FormEvent) {
    e.preventDefault();
    if (!session) return;
    const { error } = await supabase.from("classroom").insert([
      { classroom_data: newClassroom, user_id: session.user.id },
    ]);
    if (error) alert(error.message);
    else {
      setNewClassroom("");
      loadClassroom();
    }
  }

  if (loading || roleLoading) return <p className="p-6">Loading...</p>;
  if (!session) return null;
  if (userRole !== "teacher") {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black">
        <div className="bg-gray-900 p-10 rounded-xl shadow-2xl border border-gray-800">
          <h2 className="text-2xl font-bold text-red-500 mb-2 text-center">
            Unauthorized
          </h2>
          <p className="text-gray-300 text-center">
            You do not have access to the teacher dashboard.
          </p>
        </div>
      </main>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex flex-col items-center py-10">
        <div className="w-full max-w-3xl bg-gray-900 rounded-2xl shadow-2xl border border-gray-800 p-8 mb-8">
          <h1 className="text-3xl font-bold text-blue-400 mb-6 text-center flex items-center justify-center gap-2">
            <span>👩‍🏫</span> Teacher Dashboard: Student Progress
          </h1>
          <ul className="space-y-4">
            {progressRows.length === 0 && (
              <li className="text-gray-400 text-center">No progress data yet.</li>
            )}
            {progressRows.map((row) => (
              <li
                key={row.id}
                className="bg-gray-800 border border-gray-700 rounded-lg p-4 shadow flex flex-col md:flex-row md:items-center gap-2"
              >
                <span className="text-white font-mono text-xs md:w-1/4">
                  User: {row.user_id}
                </span>
                {editRow === row.id ? (
                  <>
                    <input
                      className="flex-1 px-2 py-1 bg-gray-700 text-white border border-blue-500 rounded"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                    />
                    <button
                      className="ml-2 px-3 py-1 bg-green-600 text-white rounded"
                      onClick={() => handleSave(row)}
                    >
                      Save
                    </button>
                    <button
                      className="ml-2 px-3 py-1 bg-gray-600 text-white rounded"
                      onClick={() => setEditRow(null)}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-white flex-1">
                      {row.progress_data}
                    </span>
                    <button
                      className="ml-2 px-3 py-1 bg-blue-600 text-white rounded"
                      onClick={() => handleEdit(row)}
                    >
                      Edit
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div className="w-full max-w-3xl bg-gray-900 rounded-2xl shadow-2xl border border-gray-800 p-8">
          <h1 className="text-3xl font-bold text-green-400 mb-6 text-center flex items-center justify-center gap-2">
            <span>🏫</span> Teacher Dashboard: Classroom Data
          </h1>
          <form onSubmit={addClassroom} className="flex gap-2 mb-8">
            <input
              type="text"
              placeholder="Add classroom update..."
              className="flex-1 px-4 py-2 bg-gray-800 text-white border border-gray-700 rounded-l focus:outline-none focus:ring-2 focus:ring-green-500 placeholder-gray-400"
              value={newClassroom}
              onChange={(e) => setNewClassroom(e.target.value)}
            />
            <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-r font-semibold transition-colors duration-200 disabled:opacity-60">
              Add
            </button>
          </form>
          <ul className="space-y-4">
            {classroomRows.length === 0 && (
              <li className="text-gray-400 text-center">No classroom data yet.</li>
            )}
            {classroomRows.map((row) => (
              <li key={row.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4 shadow flex flex-col md:flex-row md:items-center gap-2">
                <span className="text-white font-mono text-xs md:w-1/4">User: {row.user_id}</span>
                <span className="text-white flex-1">{row.classroom_data}</span>
                <span className="ml-4 text-xs text-gray-400">{new Date(row.created_at || "").toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}
