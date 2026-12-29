import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Terminal, Filter, Eye, CheckCircle2, XCircle, Clock, Code2 } from "lucide-react";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Spinner from "../components/ui/Spinner";
import { submissionsService } from "../services/submissions";
import { VERDICT_COLORS } from "../utils/constants";

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // Filters
  const [language, setLanguage] = useState("");
  const [verdict, setVerdict] = useState("");
  const [page, setPage] = useState(1);

  // View Code Modal
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const res = await submissionsService.getSubmissions({
        language: language || undefined,
        verdict: verdict || undefined,
        page,
        limit: 20
      });
      setSubmissions(res.submissions || []);
      setTotal(res.total || 0);
    } catch (err) {
      console.error("Error loading submissions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [language, verdict, page]);

  const handleViewCode = async (id) => {
    setModalLoading(true);
    try {
      const detail = await submissionsService.getSubmissionDetail(id);
      setSelectedSubmission(detail);
    } catch (err) {
      console.error(err);
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Submission History</h1>
          <p className="text-xs text-slate-400 mt-1">
            Review past executions, test case passes, and execution metrics.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={language}
            onChange={(e) => { setLanguage(e.target.value); setPage(1); }}
            className="bg-navy-900 border border-navy-700 text-xs text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-arena-purple"
          >
            <option value="">All Languages</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
            <option value="c">C</option>
            <option value="java">Java</option>
          </select>

          <select
            value={verdict}
            onChange={(e) => { setVerdict(e.target.value); setPage(1); }}
            className="bg-navy-900 border border-navy-700 text-xs text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-arena-purple"
          >
            <option value="">All Verdicts</option>
            <option value="Accepted">Accepted</option>
            <option value="Wrong Answer">Wrong Answer</option>
            <option value="Compilation Error">Compilation Error</option>
            <option value="Runtime Error">Runtime Error</option>
            <option value="Time Limit Exceeded">Time Limit Exceeded</option>
          </select>
        </div>
      </div>

      {/* Submissions Table */}
      <Card padding={false} className="border-navy-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy-950 text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-navy-800">
              <tr>
                <th className="py-3 px-4 w-20">ID</th>
                <th className="py-3 px-4">Problem</th>
                <th className="py-3 px-4 w-28">Language</th>
                <th className="py-3 px-4 w-40">Verdict</th>
                <th className="py-3 px-4 w-28 text-center">Runtime</th>
                <th className="py-3 px-4 w-28 text-center">Memory</th>
                <th className="py-3 px-4 w-40">Date</th>
                <th className="py-3 px-4 w-20 text-right">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800/60 font-normal">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400">
                    <Spinner size="md" className="mx-auto mb-2" />
                    <span>Loading submissions...</span>
                  </td>
                </tr>
              ) : submissions.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400">
                    No submissions found matching criteria.
                  </td>
                </tr>
              ) : (
                submissions.map((s) => {
                  const isAccepted = s.verdict === "Accepted";
                  return (
                    <tr key={s.id} className="hover:bg-navy-850/60 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs text-slate-400">#{s.id}</td>
                      <td className="py-3 px-4 font-medium text-slate-200">
                        <Link to={`/problems/${s.problem_id}`} className="hover:text-arena-cyan">
                          {s.problem_title}
                        </Link>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs uppercase text-slate-400">
                        {s.language}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-semibold ${
                            isAccepted ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {s.verdict}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          ({s.test_cases_passed}/{s.total_test_cases} passed)
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-center text-slate-300">
                        {s.execution_time}s
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-center text-slate-300">
                        {s.memory_usage}MB
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-400">
                        {new Date(s.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleViewCode(s.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-800 transition-colors"
                          title="View Source Code"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Code Inspection Modal */}
      <Modal
        isOpen={Boolean(selectedSubmission)}
        onClose={() => setSelectedSubmission(null)}
        title={`Submission #${selectedSubmission?.id} Details`}
        maxWidth="max-w-3xl"
      >
        {selectedSubmission && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 p-3 rounded-lg bg-navy-950 border border-navy-800 text-xs">
              <div>
                <span className="text-slate-400">Problem:</span>{" "}
                <span className="font-semibold text-slate-200">{selectedSubmission.problem_title}</span>
              </div>
              <div>
                <span className="text-slate-400">Verdict:</span>{" "}
                <span className="font-semibold text-emerald-400">{selectedSubmission.verdict}</span>
              </div>
              <div>
                <span className="text-slate-400">Runtime:</span>{" "}
                <span className="font-mono text-slate-200">{selectedSubmission.execution_time}s</span>
              </div>
              <div>
                <span className="text-slate-400">Memory:</span>{" "}
                <span className="font-mono text-slate-200">{selectedSubmission.memory_usage}MB</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Source Code ({selectedSubmission.language.toUpperCase()})
              </h4>
              <pre className="p-4 rounded-xl bg-navy-950 border border-navy-800 text-xs font-mono text-slate-200 overflow-x-auto whitespace-pre-wrap">
                {selectedSubmission.source_code}
              </pre>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
