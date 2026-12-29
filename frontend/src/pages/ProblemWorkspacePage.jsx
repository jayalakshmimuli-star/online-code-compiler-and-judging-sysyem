import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Editor from "@monaco-editor/react";
import {
  Play, Send, RotateCcw, Copy, Check, ChevronLeft, ChevronRight,
  Bot, Sparkles, Terminal, CheckCircle2, XCircle, AlertTriangle,
  Clock, Cpu, Settings, BookOpen, Bug, Zap, Lightbulb, Compass
} from "lucide-react";
import toast from "react-hot-toast";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import Modal from "../components/ui/Modal";
import { problemsService } from "../services/problems";
import { submissionsService } from "../services/submissions";
import { aiService } from "../services/ai";
import { LANGUAGES, DIFFICULTY_COLORS, VERDICT_COLORS } from "../utils/constants";
import { useAuth } from "../context/AuthContext";

export default function ProblemWorkspacePage() {
  const { problemId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Problem State
  const [problem, setProblem] = useState(null);
  const [loadingProblem, setLoadingProblem] = useState(true);

  // Editor State
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [code, setCode] = useState(LANGUAGES[0].starterCode);
  const [fontSize, setFontSize] = useState(14);
  const [editorTheme, setEditorTheme] = useState("vs-dark");
  const [copied, setCopied] = useState(false);

  // Execution & Console State
  const [customInput, setCustomInput] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [activeBottomTab, setActiveBottomTab] = useState("testcases"); // 'testcases', 'console', 'results'
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [selectedCaseTab, setSelectedCaseTab] = useState(0);

  // AI Mentor Slide-over Drawer
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  const [aiActiveAction, setAiActiveAction] = useState("");
  const [hintLevel, setHintLevel] = useState(1);

  // Fetch problem details
  useEffect(() => {
    const fetchProblem = async () => {
      setLoadingProblem(true);
      try {
        const data = await problemsService.getProblemDetail(problemId);
        setProblem(data);
        if (data.sample_input) {
          setCustomInput(data.sample_input);
        }
        if (data.starter_codes && data.starter_codes[selectedLang.id]) {
          setCode(data.starter_codes[selectedLang.id]);
        }
      } catch (err) {
        toast.error("Could not load problem details.");
      } finally {
        setLoadingProblem(false);
      }
    };
    fetchProblem();
  }, [problemId]);

  // Handle language switch
  const handleLanguageChange = (langId) => {
    const lang = LANGUAGES.find((l) => l.id === langId) || LANGUAGES[0];
    setSelectedLang(lang);
    if (problem?.starter_codes && problem.starter_codes[langId]) {
      setCode(problem.starter_codes[langId]);
    } else {
      setCode(lang.starterCode);
    }
  };

  // Reset starter code
  const handleResetCode = () => {
    if (problem?.starter_codes && problem.starter_codes[selectedLang.id]) {
      setCode(problem.starter_codes[selectedLang.id]);
    } else {
      setCode(selectedLang.starterCode);
    }
    toast.success("Code reset to starter template.");
  };

  // Copy code to clipboard
  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Code copied to clipboard!");
  };

  // Run Code against Custom Input or Sample Cases
  const handleRunCode = async () => {
    setRunning(true);
    setActiveBottomTab("console");
    try {
      const res = await submissionsService.runCode({
        problem_id: problem ? problem.id : undefined,
        language: selectedLang.id,
        source_code: code,
        custom_input: showCustomInput ? customInput : undefined
      });
      setRunResult(res);
      if (res.verdict === "Success" || res.verdict === "Accepted") {
        toast.success("Execution completed successfully!");
      } else {
        toast.error(`Verdict: ${res.verdict}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || "Execution failed.");
    } finally {
      setRunning(false);
    }
  };

  // Submit Code for Official Evaluation
  const handleSubmitCode = async () => {
    if (!user) {
      toast.error("Please login to submit code for evaluation.");
      navigate("/login");
      return;
    }

    setSubmitting(true);
    setActiveBottomTab("results");
    try {
      const res = await submissionsService.submitCode({
        problem_id: parseInt(problemId, 10),
        language: selectedLang.id,
        source_code: code
      });
      setSubmitResult(res);

      if (res.verdict === "Accepted") {
        toast.success(`🎉 Accepted! +${res.score_awarded} XP earned!`, { duration: 4000 });
      } else {
        toast.error(`Verdict: ${res.verdict} (${res.test_cases_passed}/${res.total_test_cases} passed)`);
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  // Trigger AI Mentor Actions
  const handleAIAction = async (actionType) => {
    setAiDrawerOpen(true);
    setAiActiveAction(actionType);
    setAiLoading(true);
    setAiResponse(null);

    try {
      let res;
      if (actionType === "explain") {
        res = await aiService.explainCode({
          problem_id: problem?.id,
          language: selectedLang.id,
          source_code: code
        });
      } else if (actionType === "debug") {
        res = await aiService.debugCode({
          problem_id: problem?.id,
          language: selectedLang.id,
          source_code: code,
          error_message: runResult?.stderr || submitResult?.error_message
        });
      } else if (actionType === "optimize") {
        res = await aiService.optimizeCode({
          problem_id: problem?.id,
          language: selectedLang.id,
          source_code: code
        });
      } else if (actionType === "complexity") {
        res = await aiService.analyzeComplexity({
          language: selectedLang.id,
          source_code: code
        });
      } else if (actionType === "hint") {
        res = await aiService.getHint({
          problem_id: parseInt(problemId, 10),
          hint_level: hintLevel,
          current_code: code
        });
        setHintLevel((lvl) => (lvl < 3 ? lvl + 1 : 1));
      }

      setAiResponse(res);
    } catch (err) {
      toast.error("AI service temporarily unavailable.");
    } finally {
      setAiLoading(false);
    }
  };

  if (loadingProblem) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-xs text-slate-400 font-medium">Loading workspace...</p>
      </div>
    );
  }

  const sampleCases = problem?.sample_test_cases || [];

  return (
    <div className="h-[calc(100vh-5.5rem)] flex flex-col overflow-hidden -mx-4 sm:-mx-6 lg:-mx-8 -my-6">
      {/* 1. WORKSPACE TOP BAR */}
      <div className="h-12 bg-navy-900 border-b border-navy-800 px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <Link
            to="/problems"
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors py-1 px-2 rounded-lg hover:bg-navy-800"
          >
            <ChevronLeft className="w-4 h-4" /> Problems
          </Link>
          <span className="text-slate-600">|</span>
          <h1 className="text-sm font-bold text-slate-100 truncate max-w-xs sm:max-w-md">
            {problem?.id}. {problem?.title}
          </h1>
          <Badge variant={problem?.difficulty}>{problem?.difficulty}</Badge>
        </div>

        <div className="flex items-center gap-2">
          {/* AI Mentor Trigger Button */}
          <button
            onClick={() => { setAiDrawerOpen(true); if (!aiResponse) handleAIAction("explain"); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-semibold transition-all shadow-sm"
          >
            <Bot className="w-3.5 h-3.5 text-arena-cyan" />
            <span>AI Mentor</span>
          </button>

          {/* Navigation to Prev / Next Problem */}
          <div className="hidden sm:flex items-center gap-1 border-l border-navy-800 pl-2">
            <button
              onClick={() => navigate(`/problems/${Math.max(1, parseInt(problemId) - 1)}`)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-navy-800"
              title="Previous Problem"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate(`/problems/${parseInt(problemId) + 1}`)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-navy-800"
              title="Next Problem"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. SPLIT SCREEN WORKSPACE: LEFT PROBLEM PANEL, RIGHT EDITOR */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* LEFT PANEL: PROBLEM DESCRIPTION */}
        <div className="w-full lg:w-5/12 h-1/2 lg:h-full border-b lg:border-b-0 lg:border-r border-navy-800 bg-navy-950 overflow-y-auto p-6 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={problem?.difficulty}>{problem?.difficulty}</Badge>
              <span className="text-xs text-slate-400 font-medium">Topic: {problem?.topic}</span>
              <span className="text-xs text-slate-500">• Time Limit: {problem?.time_limit}s</span>
              <span className="text-xs text-slate-500">• Memory: {problem?.memory_limit}MB</span>
            </div>

            <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed space-y-4">
              <p>{problem?.description}</p>

              {problem?.input_format && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mt-4 mb-1">
                    Input Format
                  </h4>
                  <p className="text-xs text-slate-400 bg-navy-900 p-2.5 rounded-lg border border-navy-800 font-mono">
                    {problem.input_format}
                  </p>
                </div>
              )}

              {problem?.output_format && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mt-4 mb-1">
                    Output Format
                  </h4>
                  <p className="text-xs text-slate-400 bg-navy-900 p-2.5 rounded-lg border border-navy-800 font-mono">
                    {problem.output_format}
                  </p>
                </div>
              )}

              {problem?.constraints && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mt-4 mb-1">
                    Constraints
                  </h4>
                  <pre className="text-xs text-slate-400 bg-navy-900 p-2.5 rounded-lg border border-navy-800 font-mono whitespace-pre-wrap">
                    {problem.constraints}
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* Sample Cases Display */}
          <div className="space-y-4 pt-4 border-t border-navy-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Sample Test Cases
            </h3>
            {sampleCases.map((tc, idx) => (
              <div key={tc.id} className="bg-navy-900 rounded-xl border border-navy-800 p-4 space-y-3">
                <span className="text-xs font-semibold text-arena-cyan">Sample Case #{idx + 1}</span>
                <div>
                  <span className="text-[11px] font-mono text-slate-400 block mb-1">Input:</span>
                  <pre className="text-xs font-mono bg-navy-950 p-2 rounded border border-navy-800 text-slate-200 whitespace-pre-wrap">
                    {tc.input_data}
                  </pre>
                </div>
                <div>
                  <span className="text-[11px] font-mono text-slate-400 block mb-1">Expected Output:</span>
                  <pre className="text-xs font-mono bg-navy-950 p-2 rounded border border-navy-800 text-emerald-400 whitespace-pre-wrap">
                    {tc.expected_output}
                  </pre>
                </div>
                {tc.explanation && (
                  <p className="text-xs text-slate-400 italic">
                    <span className="font-semibold text-slate-300">Explanation:</span> {tc.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT PANEL: MONACO EDITOR + CONSOLE */}
        <div className="w-full lg:w-7/12 h-1/2 lg:h-full flex flex-col bg-navy-900">
          {/* Editor Header Controls */}
          <div className="h-11 bg-navy-950 border-b border-navy-800 px-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              {/* Language Selector */}
              <select
                value={selectedLang.id}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="bg-navy-850 border border-navy-700 text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-arena-purple"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>

              {/* Font Size Selector */}
              <select
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="bg-navy-850 border border-navy-700 text-slate-200 text-xs rounded-lg px-2 py-1.5 focus:outline-none"
              >
                <option value={12}>12px</option>
                <option value={14}>14px</option>
                <option value={16}>16px</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleCopyCode}
                className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-navy-800 transition-colors"
                title="Copy Code"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
              <button
                onClick={handleResetCode}
                className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-navy-800 transition-colors"
                title="Reset to Starter Code"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Monaco Code Editor */}
          <div className="flex-1 relative overflow-hidden bg-navy-950">
            <Editor
              height="100%"
              language={selectedLang.monacoLang}
              value={code}
              onChange={(newVal) => setCode(newVal || "")}
              theme={editorTheme}
              options={{
                fontSize: fontSize,
                fontFamily: "JetBrains Mono, Fira Code, monospace",
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                automaticLayout: true,
                tabSize: 4,
                padding: { top: 12, bottom: 12 }
              }}
            />
          </div>

          {/* Console / Output Tabs Drawer */}
          <div className="h-56 bg-navy-950 border-t border-navy-800 flex flex-col shrink-0">
            {/* Tabs Header */}
            <div className="h-9 bg-navy-900 border-b border-navy-800 px-4 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setActiveBottomTab("testcases")}
                  className={`px-3 py-1 text-xs font-semibold rounded-t transition-colors ${
                    activeBottomTab === "testcases"
                      ? "bg-navy-950 text-slate-100 border-t-2 border-arena-cyan"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Test Cases
                </button>
                <button
                  onClick={() => setActiveBottomTab("console")}
                  className={`px-3 py-1 text-xs font-semibold rounded-t transition-colors ${
                    activeBottomTab === "console"
                      ? "bg-navy-950 text-slate-100 border-t-2 border-arena-purple"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Run Output
                </button>
                <button
                  onClick={() => setActiveBottomTab("results")}
                  className={`px-3 py-1 text-xs font-semibold rounded-t transition-colors ${
                    activeBottomTab === "results"
                      ? "bg-navy-950 text-slate-100 border-t-2 border-emerald-400"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Judge Verdict
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowCustomInput(!showCustomInput)}
                  className={`text-[11px] font-medium px-2 py-0.5 rounded transition-colors ${
                    showCustomInput ? "bg-cyan-500/20 text-arena-cyan" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Custom Input {showCustomInput ? "✓" : ""}
                </button>
              </div>
            </div>

            {/* Tabs Content */}
            <div className="flex-1 p-3 overflow-y-auto font-mono text-xs text-slate-300">
              {/* TAB 1: Test Cases */}
              {activeBottomTab === "testcases" && (
                <div className="space-y-3">
                  {showCustomInput ? (
                    <div className="space-y-1">
                      <span className="text-[11px] text-slate-400 block font-sans">Standard Input (stdin):</span>
                      <textarea
                        rows={4}
                        value={customInput}
                        onChange={(e) => setCustomInput(e.target.value)}
                        placeholder="Type custom standard input here..."
                        className="w-full bg-navy-900 border border-navy-700 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-arena-cyan resize-none"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        {sampleCases.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedCaseTab(idx)}
                            className={`px-2.5 py-1 rounded text-xs transition-colors ${
                              selectedCaseTab === idx
                                ? "bg-navy-800 text-arena-cyan border border-cyan-500/30"
                                : "text-slate-400 hover:bg-navy-900"
                            }`}
                          >
                            Case #{idx + 1}
                          </button>
                        ))}
                      </div>
                      {sampleCases[selectedCaseTab] && (
                        <div className="bg-navy-900 p-2.5 rounded-lg border border-navy-800 space-y-2">
                          <div>
                            <span className="text-slate-400 block text-[10px]">Input:</span>
                            <pre className="text-slate-200 whitespace-pre-wrap">
                              {sampleCases[selectedCaseTab].input_data}
                            </pre>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">Expected:</span>
                            <pre className="text-emerald-400 whitespace-pre-wrap">
                              {sampleCases[selectedCaseTab].expected_output}
                            </pre>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: Run Output */}
              {activeBottomTab === "console" && (
                <div className="space-y-2">
                  {running ? (
                    <div className="flex items-center gap-2 text-slate-400 py-4">
                      <Spinner size="sm" />
                      <span>Executing code in container sandbox...</span>
                    </div>
                  ) : runResult ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className={`font-semibold ${runResult.verdict === "Success" || runResult.verdict === "Accepted" ? "text-emerald-400" : "text-rose-400"}`}>
                          Verdict: {runResult.verdict}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {runResult.execution_time}s | {runResult.memory_usage}MB
                        </span>
                      </div>
                      {runResult.stdout && (
                        <div>
                          <span className="text-[10px] text-slate-400 block">stdout:</span>
                          <pre className="bg-navy-900 p-2.5 rounded border border-navy-800 text-slate-200 whitespace-pre-wrap">
                            {runResult.stdout}
                          </pre>
                        </div>
                      )}
                      {runResult.stderr && (
                        <div>
                          <span className="text-[10px] text-rose-400 block">stderr:</span>
                          <pre className="bg-rose-950/20 p-2.5 rounded border border-rose-900/30 text-rose-400 whitespace-pre-wrap">
                            {runResult.stderr}
                          </pre>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-slate-500 py-4 text-center">Click "Run Code" to test execution.</p>
                  )}
                </div>
              )}

              {/* TAB 3: Judge Verdict */}
              {activeBottomTab === "results" && (
                <div className="space-y-2">
                  {submitting ? (
                    <div className="flex items-center gap-2 text-slate-400 py-4">
                      <Spinner size="sm" />
                      <span>Evaluating against hidden test cases...</span>
                    </div>
                  ) : submitResult ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-navy-800 pb-2">
                        <div className="flex items-center gap-2">
                          {submitResult.verdict === "Accepted" ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-400" />
                          )}
                          <span className={`text-base font-bold ${submitResult.verdict === "Accepted" ? "text-emerald-400" : "text-rose-400"}`}>
                            {submitResult.verdict}
                          </span>
                        </div>
                        <span className="text-xs text-slate-400 font-mono">
                          Passed: {submitResult.test_cases_passed}/{submitResult.total_test_cases}
                        </span>
                      </div>

                      {/* Test Cases Results List */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {submitResult.test_case_results?.map((res) => {
                          const isPassed = res.verdict === "Accepted";
                          return (
                            <div
                              key={res.test_case_num}
                              className={`p-2 rounded-lg border text-xs flex items-center justify-between ${
                                isPassed
                                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                  : "bg-rose-500/10 border-rose-500/30 text-rose-400"
                              }`}
                            >
                              <span>Case #{res.test_case_num}</span>
                              <span className="font-semibold">{res.verdict}</span>
                            </div>
                          );
                        })}
                      </div>

                      {submitResult.error_message && (
                        <div className="bg-rose-950/20 p-2.5 rounded border border-rose-900/30 text-rose-400">
                          <p className="font-semibold text-xs mb-1">Diagnostic Output:</p>
                          <pre className="text-[11px] whitespace-pre-wrap">{submitResult.error_message}</pre>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-slate-500 py-4 text-center">Click "Submit Solution" for full judging.</p>
                  )}
                </div>
              )}
            </div>

            {/* Run / Submit Action Bar */}
            <div className="h-12 bg-navy-900 border-t border-navy-800 px-4 flex items-center justify-end gap-3 shrink-0">
              <Button
                variant="secondary"
                size="sm"
                icon={Play}
                loading={running}
                onClick={handleRunCode}
              >
                Run Code
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Send}
                loading={submitting}
                onClick={handleSubmitCode}
              >
                Submit Solution
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. AI CODE MENTOR SLIDE-OVER DRAWER */}
      {aiDrawerOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-navy-900 border-l border-navy-700 shadow-2xl flex flex-col animate-fade-in">
          {/* Drawer Header */}
          <div className="h-14 px-5 border-b border-navy-800 flex items-center justify-between bg-navy-950 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-arena-purple to-arena-cyan flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">AI Code Mentor</h3>
                <span className="text-[10px] text-arena-cyan font-mono">Gemini 3.8 Flash</span>
              </div>
            </div>
            <button
              onClick={() => setAiDrawerOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-navy-800"
            >
              ✕
            </button>
          </div>

          {/* Action Pills */}
          <div className="p-3 bg-navy-950/60 border-b border-navy-800 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-xs shrink-0">
            {[
              { id: "explain", label: "Explain Code", icon: BookOpen },
              { id: "debug", label: "Find Bugs", icon: Bug },
              { id: "optimize", label: "Optimize", icon: Zap },
              { id: "complexity", label: "Complexity", icon: Clock },
              { id: "hint", label: `Hint (${hintLevel})`, icon: Lightbulb }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => handleAIAction(id)}
                disabled={aiLoading}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  aiActiveAction === id
                    ? "bg-arena-purple text-white shadow-md shadow-purple-600/20"
                    : "bg-navy-850 text-slate-300 hover:text-white hover:bg-navy-800"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* AI Content Area */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {aiLoading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
                <Spinner size="lg" />
                <p className="text-xs font-medium">Analyzing solution with Gemini AI...</p>
              </div>
            ) : aiResponse ? (
              <div className="prose prose-invert prose-xs max-w-none text-slate-200 leading-relaxed space-y-3 whitespace-pre-wrap">
                {aiResponse.content}
                <div className="pt-4 border-t border-navy-800 text-[10px] text-slate-500 font-mono">
                  Engine: {aiResponse.model_used}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-slate-500 space-y-2">
                <Bot className="w-10 h-10 mx-auto text-slate-600" />
                <p className="text-xs">Select any action above to receive AI guidance.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
