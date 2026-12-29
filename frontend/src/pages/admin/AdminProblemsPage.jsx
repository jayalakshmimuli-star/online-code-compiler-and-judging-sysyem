import { useState, useEffect } from "react";
import { Plus, Trash2, Edit2, CheckCircle, Code2, PlusCircle } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Spinner from "../../components/ui/Spinner";
import api from "../../services/api";
import { DSA_TOPICS } from "../../utils/constants";

export default function AdminProblemsPage() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Problem Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    difficulty: "easy",
    topic: "Arrays",
    description: "",
    input_format: "",
    output_format: "",
    constraints: "",
    sample_input: "",
    sample_output: "",
    time_limit: 2.0,
    memory_limit: 256,
    is_daily: false
  });
  const [creating, setCreating] = useState(false);

  // Add Test Case Modal
  const [testCaseModalOpen, setTestCaseModalOpen] = useState(false);
  const [selectedProblemId, setSelectedProblemId] = useState(null);
  const [tcForm, setTcForm] = useState({
    input_data: "",
    expected_output: "",
    is_sample: false,
    explanation: ""
  });
  const [addingTc, setAddingTc] = useState(false);

  const fetchProblems = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/problems?limit=100");
      setProblems(res.data.problems || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load problems.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems();
  }, []);

  const handleCreateProblem = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      toast.error("Please fill required fields.");
      return;
    }

    setCreating(true);
    try {
      await api.post("/api/admin/problems", {
        ...formData,
        tags: [formData.topic],
        test_cases: [
          {
            input_data: formData.sample_input || "sample",
            expected_output: formData.sample_output || "output",
            is_sample: true
          }
        ]
      });
      toast.success("Problem created successfully!");
      setCreateModalOpen(false);
      fetchProblems();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create problem.");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteProblem = async (id) => {
    if (!window.confirm(`Delete problem #${id}? This will remove all associated submissions.`)) return;
    try {
      await api.delete(`/api/admin/problems/${id}`);
      toast.success("Problem deleted.");
      fetchProblems();
    } catch (err) {
      toast.error("Failed to delete problem.");
    }
  };

  const handleAddTestCase = async (e) => {
    e.preventDefault();
    if (!tcForm.input_data || !tcForm.expected_output) {
      toast.error("Please provide both input and expected output.");
      return;
    }

    setAddingTc(true);
    try {
      await api.post(`/api/admin/problems/${selectedProblemId}/test-cases`, tcForm);
      toast.success("Test case added successfully!");
      setTestCaseModalOpen(false);
      setTcForm({ input_data: "", expected_output: "", is_sample: false, explanation: "" });
    } catch (err) {
      toast.error("Failed to add test case.");
    } finally {
      setAddingTc(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Problem Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            Create, edit, or configure hidden test cases for CodeArena problems.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          icon={Plus}
          onClick={() => setCreateModalOpen(true)}
        >
          Create New Problem
        </Button>
      </div>

      <Card padding={false} className="border-navy-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy-950 text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-navy-800">
              <tr>
                <th className="py-3 px-4 w-16">ID</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4 w-28">Difficulty</th>
                <th className="py-3 px-4 w-36">Topic</th>
                <th className="py-3 px-4 w-28 text-center">Submissions</th>
                <th className="py-3 px-4 w-36 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800/60 font-normal">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <Spinner size="md" className="mx-auto mb-2" />
                    <span>Loading problems...</span>
                  </td>
                </tr>
              ) : (
                problems.map((p) => (
                  <tr key={p.id} className="hover:bg-navy-850/60">
                    <td className="py-3 px-4 font-mono text-xs text-slate-400">#{p.id}</td>
                    <td className="py-3 px-4 font-semibold text-slate-200">{p.title}</td>
                    <td className="py-3 px-4"><Badge variant={p.difficulty}>{p.difficulty}</Badge></td>
                    <td className="py-3 px-4 text-xs text-slate-400">{p.topic}</td>
                    <td className="py-3 px-4 text-center font-mono text-xs text-slate-300">
                      {p.total_submissions}
                    </td>
                    <td className="py-3 px-4 text-right space-x-1">
                      <button
                        onClick={() => { setSelectedProblemId(p.id); setTestCaseModalOpen(true); }}
                        className="p-1.5 rounded-lg text-arena-cyan hover:bg-cyan-500/10"
                        title="Add Test Case"
                      >
                        <PlusCircle className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProblem(p.id)}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
                        title="Delete Problem"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create Problem Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Problem"
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleCreateProblem} className="space-y-4">
          <Input
            label="Title"
            placeholder="e.g. Reverse Linked List"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Difficulty
              </label>
              <select
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                className="w-full bg-navy-850 border border-navy-700 text-xs text-slate-200 rounded-lg p-2.5"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Topic
              </label>
              <select
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                className="w-full bg-navy-850 border border-navy-700 text-xs text-slate-200 rounded-lg p-2.5"
              >
                {DSA_TOPICS.filter((t) => t !== "All").map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Description
            </label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Full problem statement..."
              className="w-full bg-navy-850 border border-navy-700 rounded-lg p-2.5 text-xs text-slate-200"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Sample Input"
              placeholder="e.g. 5\n1 2 3 4 5"
              value={formData.sample_input}
              onChange={(e) => setFormData({ ...formData, sample_input: e.target.value })}
            />
            <Input
              label="Sample Output"
              placeholder="e.g. 5 4 3 2 1"
              value={formData.sample_output}
              onChange={(e) => setFormData({ ...formData, sample_output: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" loading={creating}>
              Save Problem
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Test Case Modal */}
      <Modal
        isOpen={testCaseModalOpen}
        onClose={() => setTestCaseModalOpen(false)}
        title={`Add Test Case to Problem #${selectedProblemId}`}
      >
        <form onSubmit={handleAddTestCase} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Input Data (stdin)
            </label>
            <textarea
              rows={3}
              value={tcForm.input_data}
              onChange={(e) => setTcForm({ ...tcForm, input_data: e.target.value })}
              className="w-full bg-navy-850 border border-navy-700 rounded-lg p-2.5 text-xs font-mono text-slate-200"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Expected Output (stdout)
            </label>
            <textarea
              rows={3}
              value={tcForm.expected_output}
              onChange={(e) => setTcForm({ ...tcForm, expected_output: e.target.value })}
              className="w-full bg-navy-850 border border-navy-700 rounded-lg p-2.5 text-xs font-mono text-slate-200"
              required
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={tcForm.is_sample}
              onChange={(e) => setTcForm({ ...tcForm, is_sample: e.target.checked })}
              className="rounded bg-navy-850 border-navy-700 text-arena-purple"
            />
            Is Sample Case (Visible in problem description)?
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setTestCaseModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" loading={addingTc}>
              Add Test Case
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
