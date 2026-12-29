import { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search, Filter, CheckCircle2, Clock, Code2, ArrowUpDown,
  Sparkles, Flame, Tag, ChevronLeft, ChevronRight, X, RotateCcw,
  BookOpen, Layers
} from "lucide-react";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import { problemsService } from "../services/problems";
import { DIFFICULTY_COLORS, DSA_TOPICS } from "../utils/constants";

export default function ProblemsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [problems, setProblems] = useState([]);
  const [daily, setDaily] = useState(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [difficulty, setDifficulty] = useState(searchParams.get("difficulty") || "all");
  const [topic, setTopic] = useState(searchParams.get("topic") || "all");
  const [sortBy, setSortBy] = useState(searchParams.get("sort_by") || "");
  const [page, setPage] = useState(parseInt(searchParams.get("page") || "1", 10));

  // Sync state changes with URL query parameters for bookmarking/navigation
  useEffect(() => {
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (difficulty !== "all") params.difficulty = difficulty;
    if (topic !== "all") params.topic = topic;
    if (sortBy) params.sort_by = sortBy;
    if (page > 1) params.page = page.toString();
    setSearchParams(params, { replace: true });
  }, [search, difficulty, topic, sortBy, page, setSearchParams]);

  const fetchProblems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await problemsService.getProblems({
        search: search.trim() || undefined,
        difficulty: difficulty !== "all" ? difficulty : undefined,
        topic: topic !== "all" ? topic : undefined,
        sort_by: sortBy || undefined,
        page,
        limit: 15
      });
      setProblems(res.problems || []);
      setTotal(res.total || 0);
    } catch (err) {
      console.error("Error fetching problems:", err);
    } finally {
      setLoading(false);
    }
  }, [search, difficulty, topic, sortBy, page]);

  const fetchDaily = async () => {
    try {
      const d = await problemsService.getDailyChallenge();
      setDaily(d);
    } catch (e) {
      // Daily challenge optional on first load
    }
  };

  useEffect(() => {
    fetchDaily();
  }, []);

  // Debounced live search & instant filter response
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProblems();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchProblems]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearch("");
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearch("");
    setDifficulty("all");
    setTopic("all");
    setSortBy("");
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(total / 15));
  const hasActiveFilters = Boolean(search.trim() || difficulty !== "all" || topic !== "all" || sortBy);

  const startRecord = total === 0 ? 0 : (page - 1) * 15 + 1;
  const endRecord = Math.min(page * 15, total);

  // Top topic chips list covering all required DSA categories
  const TOPIC_CHIPS = [
    "All", "Arrays", "Strings", "Searching", "Sorting",
    "Linked Lists", "Stacks", "Queues", "Trees", "Graphs",
    "Dynamic Programming"
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 1. DAILY CHALLENGE HERO BANNER */}
      {daily && (
        <div className="bg-gradient-to-r from-orange-950/40 via-navy-900 to-navy-900 border border-orange-500/30 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-orange-400 uppercase tracking-wider">
                  Today's Challenge
                </span>
                <Badge variant={daily.difficulty}>{daily.difficulty}</Badge>
                {daily.user_status === "solved" && (
                  <Badge variant="green" size="sm">Solved</Badge>
                )}
              </div>
              <h2 className="text-lg font-bold text-white mt-0.5">{daily.title}</h2>
              <p className="text-xs text-slate-400">
                Topic: {daily.topic} • Bonus: +{daily.bonus_xp} XP
              </p>
            </div>
          </div>
          <Link to={`/problems/${daily.problem_id}`}>
            <Button variant="primary" size="md">
              Solve Daily Challenge
            </Button>
          </Link>
        </div>
      )}

      {/* 2. FILTER & SEARCH TOOLBAR */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-4">
          {/* Search Input with Clear Button */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by title, number (#1), topic, or tag..."
              value={search}
              onChange={handleSearchChange}
              className="w-full bg-navy-850 border border-navy-700 text-slate-200 text-sm rounded-xl pl-10 pr-9 py-2.5 focus:outline-none focus:border-arena-purple placeholder-slate-500 transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Difficulty Filter */}
            <select
              value={difficulty}
              onChange={(e) => { setDifficulty(e.target.value); setPage(1); }}
              className="bg-navy-850 border border-navy-700 text-slate-200 text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-arena-purple cursor-pointer hover:border-navy-600 transition-colors"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            {/* Topic Filter */}
            <select
              value={topic}
              onChange={(e) => { setTopic(e.target.value); setPage(1); }}
              className="bg-navy-850 border border-navy-700 text-slate-200 text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-arena-purple max-w-44 cursor-pointer hover:border-navy-600 transition-colors"
            >
              <option value="all">All Topics</option>
              {DSA_TOPICS.map((t) => (
                <option key={t} value={t.toLowerCase()}>{t}</option>
              ))}
            </select>

            {/* Sort Order */}
            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
              className="bg-navy-850 border border-navy-700 text-slate-200 text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-arena-purple cursor-pointer hover:border-navy-600 transition-colors"
            >
              <option value="">Default Order</option>
              <option value="acceptance_desc">Highest Acceptance</option>
              <option value="acceptance_asc">Lowest Acceptance</option>
              <option value="submissions_desc">Most Submissions</option>
            </select>
          </div>
        </div>

        {/* Quick Topic Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
          {TOPIC_CHIPS.map((chip) => {
            const isSelected = topic.toLowerCase() === chip.toLowerCase() || (chip === "All" && topic === "all");
            return (
              <button
                key={chip}
                onClick={() => {
                  setTopic(chip === "All" ? "all" : chip.toLowerCase());
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? "bg-arena-purple text-white shadow-md shadow-purple-600/30 scale-105"
                    : "bg-navy-850/80 text-slate-400 hover:text-slate-200 hover:bg-navy-800 border border-navy-800"
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        {/* Active Filters Bar */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-400">
            <span className="font-medium text-slate-500">Active filters:</span>
            {search.trim() && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-navy-800 border border-navy-700 text-arena-cyan">
                Search: "{search.trim()}"
                <button onClick={handleClearSearch} className="hover:text-white">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {difficulty !== "all" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-navy-800 border border-navy-700 text-slate-200 capitalize">
                Difficulty: {difficulty}
                <button onClick={() => { setDifficulty("all"); setPage(1); }} className="hover:text-white">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {topic !== "all" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-navy-800 border border-navy-700 text-slate-200 capitalize">
                Topic: {topic}
                <button onClick={() => { setTopic("all"); setPage(1); }} className="hover:text-white">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {sortBy && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-navy-800 border border-navy-700 text-slate-200">
                Sorted
                <button onClick={() => { setSortBy(""); setPage(1); }} className="hover:text-white">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              onClick={handleResetFilters}
              className="text-arena-purple hover:underline hover:text-purple-400 ml-1 text-xs font-medium"
            >
              Reset all
            </button>
          </div>
        )}
      </div>

      {/* 3. PROBLEMS TABLE */}
      <Card padding={false} className="overflow-hidden border-navy-800 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy-950 text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-navy-800">
              <tr>
                <th className="py-3.5 px-4 w-14 text-center">Status</th>
                <th className="py-3.5 px-4">Title</th>
                <th className="py-3.5 px-4 w-28">Difficulty</th>
                <th className="py-3.5 px-4 w-36">Topic</th>
                <th className="py-3.5 px-4 w-28 text-center">Acceptance</th>
                <th className="py-3.5 px-4 w-24 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800/60 font-normal">
              {loading ? (
                // Modern Loading Skeletons
                Array.from({ length: 8 }).map((_, idx) => (
                  <tr key={`skeleton-${idx}`} className="animate-pulse">
                    <td className="py-4 px-4 text-center">
                      <div className="w-3.5 h-3.5 bg-navy-800 rounded-full mx-auto" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 bg-navy-800 rounded w-48 mb-2" />
                      <div className="h-2.5 bg-navy-850 rounded w-24" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-5 bg-navy-800 rounded-full w-16" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-3.5 bg-navy-800 rounded w-20" />
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="h-3.5 bg-navy-800 rounded w-12 mx-auto" />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="h-7 bg-navy-800 rounded-lg w-16 ml-auto" />
                    </td>
                  </tr>
                ))
              ) : problems.length === 0 ? (
                // Professional Empty State
                <tr>
                  <td colSpan="6" className="py-16 px-4 text-center">
                    <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-navy-850 border border-navy-750 flex items-center justify-center text-arena-purple shadow-lg shadow-purple-900/10">
                      <Filter className="w-7 h-7" />
                    </div>
                    <h3 className="text-base font-bold text-white mb-1">
                      No problems match your current criteria
                    </h3>
                    <p className="text-xs text-slate-400 max-w-md mx-auto mb-5">
                      We couldn't find any challenges matching your search or filters. Try adjusting keywords, changing topics, or resetting all filters.
                    </p>
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={RotateCcw}
                      onClick={handleResetFilters}
                    >
                      Reset All Filters
                    </Button>
                  </td>
                </tr>
              ) : (
                problems.map((p) => {
                  const isSolved = p.user_status === "solved";
                  const isAttempted = p.user_status === "attempted";

                  // Color code acceptance rate
                  let accColor = "text-slate-300";
                  if (p.acceptance_rate >= 60) accColor = "text-emerald-400";
                  else if (p.acceptance_rate >= 40) accColor = "text-cyan-400";
                  else if (p.acceptance_rate > 0) accColor = "text-amber-400";

                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-navy-850/60 transition-colors group"
                    >
                      {/* Status Icon */}
                      <td className="py-3.5 px-4 text-center">
                        {isSolved ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 inline" title="Solved" />
                        ) : isAttempted ? (
                          <Clock className="w-4 h-4 text-amber-400 inline" title="Attempted" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-slate-700 inline-block group-hover:bg-slate-500 transition-colors" />
                        )}
                      </td>

                      {/* Title & Tags */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <Link
                            to={`/problems/${p.id}`}
                            className="font-medium text-slate-200 group-hover:text-arena-cyan transition-colors"
                          >
                            {p.id}. {p.title}
                          </Link>
                          {p.tags && p.tags.length > 0 && (
                            <div className="flex items-center gap-1.5 mt-1">
                              {p.tags.slice(0, 3).map((t) => (
                                <span
                                  key={t.id}
                                  className="text-[10px] text-slate-400 font-medium bg-navy-800/80 px-1.5 py-0.5 rounded border border-navy-750"
                                >
                                  #{t.name}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Difficulty Badge */}
                      <td className="py-3.5 px-4">
                        <Badge variant={p.difficulty}>{p.difficulty}</Badge>
                      </td>

                      {/* Topic */}
                      <td className="py-3.5 px-4 text-slate-300 text-xs font-medium">
                        {p.topic}
                      </td>

                      {/* Acceptance % */}
                      <td className={`py-3.5 px-4 text-center font-mono text-xs font-semibold ${accColor}`}>
                        {p.acceptance_rate}%
                      </td>

                      {/* Solve CTA */}
                      <td className="py-3.5 px-4 text-right">
                        <Link to={`/problems/${p.id}`}>
                          <Button variant="secondary" size="sm" className="group-hover:border-arena-purple group-hover:text-white transition-all">
                            Solve
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="px-6 py-4 bg-navy-950/80 border-t border-navy-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>
            Showing <strong className="text-slate-200">{startRecord}</strong>–<strong className="text-slate-200">{endRecord}</strong> of <strong className="text-slate-200">{total}</strong> problems
          </span>

          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              icon={ChevronLeft}
            >
              Previous
            </Button>

            {/* Quick Page Jump Buttons */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
              <button
                key={pNum}
                onClick={() => setPage(pNum)}
                className={`w-7 h-7 rounded-lg text-xs font-semibold transition-colors ${
                  page === pNum
                    ? "bg-arena-purple text-white shadow-sm shadow-purple-600/30"
                    : "text-slate-400 hover:text-white hover:bg-navy-800"
                }`}
              >
                {pNum}
              </button>
            ))}

            <Button
              variant="secondary"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              icon={ChevronRight}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
