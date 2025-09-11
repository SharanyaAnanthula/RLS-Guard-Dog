"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/lib/useAuth";
import Navbar from "@/components/Navbar";

interface ProgressRow {
  id: string;
  progress_data: string;
  created_at: string;
}

interface ClassroomRow {
  id: string;
  classroom_data: string;
  created_at: string;
}

export default function DashboardPage() {
  const { session, loading } = useAuth();
  const [progressRows, setProgressRows] = useState<ProgressRow[]>([]);
  const [newProgress, setNewProgress] = useState("");
  const [classroomRows, setClassroomRows] = useState<ClassroomRow[]>([]);
  const [newClassroom, setNewClassroom] = useState("");

  useEffect(() => {
    if (session) {
      loadProgress();
      loadClassroom();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  async function loadProgress() {
    if (!session) return;
    const { data, error } = await supabase
      .from("progress")
      .select("id, progress_data, created_at")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false });
    if (error) console.error(error);
    else setProgressRows((data as ProgressRow[]) || []);
  }

  async function addProgress(e: React.FormEvent) {
    e.preventDefault();
    if (!session) return;
    const { error } = await supabase.from("progress").insert([
      { progress_data: newProgress, user_id: session.user.id },
    ]);
    if (error) alert(error.message);
    else {
      setNewProgress("");
      loadProgress();
    }
  }

  async function loadClassroom() {
    if (!session) return;
    const { data, error } = await supabase
      .from("classroom")
      .select("id, classroom_data, created_at")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false });
    if (error) console.error(error);
    else setClassroomRows((data as ClassroomRow[]) || []);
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

  if (loading) return <p className="p-6">Loading...</p>;
  if (!session) return null;

  return (
    <>
      <Navbar />
      <main className="p-6 min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex flex-col items-center">
        <div className="w-full max-w-2xl bg-gray-900 rounded-2xl shadow-2xl border border-gray-800 p-8 mb-8">
          <h1 className="text-2xl font-bold text-blue-400 mb-6 text-center">
            📈 My Progress
          </h1>
          <form onSubmit={addProgress} className="flex gap-2 mb-8">
            <input
              type="text"
              placeholder="Add progress update..."
              className="flex-1 px-4 py-2 bg-gray-800 text-white border border-gray-700 rounded-l focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
              value={newProgress}
              onChange={(e) => setNewProgress(e.target.value)}
            />
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-r font-semibold transition-colors duration-200 disabled:opacity-60">
              Add
            </button>
          </form>
          <ul className="space-y-4">
            {progressRows.length === 0 && (
              <li className="text-gray-400 text-center">
                No progress yet. Start by adding one!
              </li>
            )}
            {progressRows.map((row) => (
              <li
                key={row.id}
                className="bg-gray-800 border border-gray-700 rounded-lg p-4 shadow flex flex-col md:flex-row md:items-center gap-2"
              >
                <span className="text-white flex-1">{row.progress_data}</span>
                <span className="ml-4 text-xs text-gray-400">
                  {new Date(row.created_at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="w-full max-w-2xl bg-gray-900 rounded-2xl shadow-2xl border border-gray-800 p-8">
          <h1 className="text-2xl font-bold text-green-400 mb-6 text-center">
            🏫 My Classroom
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
              <li className="text-gray-400 text-center">
                No classroom data yet. Start by adding one!
              </li>
            )}
            {classroomRows.map((row) => (
              <li
                key={row.id}
                className="bg-gray-800 border border-gray-700 rounded-lg p-4 shadow flex flex-col md:flex-row md:items-center gap-2"
              >
                <span className="text-white flex-1">{row.classroom_data}</span>
                <span className="ml-4 text-xs text-gray-400">
                  {new Date(row.created_at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}
