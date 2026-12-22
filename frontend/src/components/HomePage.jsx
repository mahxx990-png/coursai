import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Play, BookOpen, ArrowRight, User, ShieldCheck, Sparkles, MonitorPlay, Bookmark, Book, X, ChevronDown, Languages } from 'lucide-react';
import Header from './Header';
import dataset100 from '../../../backend/courses_dataset_100.json';
import AICourseMatchmaker from './AICourseMatchmaker';
import SkeletonCard from './SkeletonCard';

const INITIAL_COURSES = dataset100.map((item, index) => {
  let ytId = 'k9TUPpGqYTo';
  if (item.playlist_url && item.playlist_url.includes('list=')) {
    ytId = item.playlist_url.split('list=')[1].split('&')[0];
  }
  return {
    id: item.course_id,
    title: item.title,
    instructor: item.instructor,
    category: item.category || 'General',
    thumbnail: `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`,
    description: item.description || `Master ${item.title} taught by ${item.instructor}. Interactive watch room, transcript-grounded AI tutor, and quizzes.`,
    video_count: 3,
    first_video_id: `${item.course_id}-lesson-1`,
    difficulty: index % 3 === 0 ? 'Advanced' : (index % 2 === 0 ? 'Intermediate' : 'Beginner'),
    language: index % 4 === 0 ? 'Arabic' : 'English',
  };
});

const EASE_OUT = [0.16, 1, 0.3, 1];

const DIFFICULTY_LEVEL = { Beginner: 1, Intermediate: 2, Advanced: 3 };

function DifficultyMeter({ level }) {
  const n = DIFFICULTY_LEVEL[level] || 0;
  return (
    <span className="inline-flex items-center gap-1.5" title={level}>
      <span className="flex items-end gap-[2px]" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-[3px] rounded-sm ${i <= n ? 'bg-primary-light' : 'bg-white/15'}`}
            style={{ height: `${4 + i * 3}px` }}
          />
        ))}
      </span>
      <span>{level}</span>
    </span>
  );
}

function FilterSelect({ label, value, onChange, children }) {
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={onChange}
        className="appearance-none h-10 rounded-lg bg-dark-900 border border-white/[0.08] hover:border-white/20 pl-3.5 pr-9 text-sm text-slate-200 transition-colors focus:outline-none focus-visible:border-primary-light"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 w-4 h-4 text-slate-400" aria-hidden="true" />
    </label>
  );
}

export default function HomePage({ user, onOpenAuth }) {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [isAIMatchmakerOpen, setIsAIMatchmakerOpen] = useState(false);
  const [aiRecommendedCourses, setAiRecommendedCourses] = useState(null);
  const [selectedCourseForModal, setSelectedCourseForModal] = useState(null);

  const [savedCourses, setSavedCourses] = useState(() => JSON.parse(localStorage.getItem('coursai_saved') || '[]'));

  const toggleSaved = (e, courseId) => {
    e.stopPropagation();
    const newSaved = savedCourses.includes(courseId)
      ? savedCourses.filter(id => id !== courseId)
      : [...savedCourses, courseId];
    setSavedCourses(newSaved);
    localStorage.setItem('coursai_saved', JSON.stringify(newSaved));
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Close the enrol dialog with Escape
  useEffect(() => {
    if (!selectedCourseForModal) return;
    const onKey = (e) => { if (e.key === 'Escape') setSelectedCourseForModal(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCourseForModal]);

  const fetchCourses = async () => {
    setIsLoading(true);
    // Simulate network delay for skeletons
    await new Promise(resolve => setTimeout(resolve, 800));
    try {
      const res = await fetch(`/api/courses`);
      if (res.ok) {
        const data = await res.json();
        if (data.courses && data.courses.length > 0) {
          const upgradedCourses = data.courses.map((c, idx) => ({
            ...c,
            thumbnail: c.thumbnail.replace('hqdefault.jpg', 'maxresdefault.jpg'),
            difficulty: idx % 3 === 0 ? 'Advanced' : (idx % 2 === 0 ? 'Intermediate' : 'Beginner'),
            language: idx % 4 === 0 ? 'Arabic' : 'English',
          }));
          setCourses(upgradedCourses);
        } else {
          setCourses(INITIAL_COURSES);
        }
      } else {
        setCourses(INITIAL_COURSES);
      }
    } catch (err) {
      console.warn("Backend API offline. Displaying local dataset.");
      setCourses(INITIAL_COURSES);
    } finally {
      setIsLoading(false);
    }
  };

  const categories = ['All', ...Array.from(new Set(courses.map(c => c.category).filter(Boolean)))];

  const filteredCourses = courses.filter(course => {
    if (aiRecommendedCourses) {
      return aiRecommendedCourses.includes(course.id);
    }

    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (course.title || '').toLowerCase().includes(q) ||
      (course.instructor || '').toLowerCase().includes(q) ||
      (course.description || '').toLowerCase().includes(q);

    const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'All' || course.difficulty === selectedDifficulty;
    const matchesLanguage = selectedLanguage === 'All' || course.language === selectedLanguage;

    return matchesSearch && matchesCategory && matchesDifficulty && matchesLanguage;
  }).sort((a, b) => {
    if (sortBy === 'videos_desc') return (b.video_count || 0) - (a.video_count || 0);
    if (sortBy === 'videos_asc') return (a.video_count || 0) - (b.video_count || 0);
    return 0; // newest: keep source order
  });

  const featured = courses[0];
  const hasActiveFilters = searchQuery || selectedCategory !== 'All' || selectedDifficulty !== 'All' || selectedLanguage !== 'All' || aiRecommendedCourses;

  const clearAll = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedDifficulty('All');
    setSelectedLanguage('All');
    setAiRecommendedCourses(null);
  };

  const navButton = 'inline-flex items-center gap-2 h-9 px-3 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors';

  return (
    <div className="min-h-screen flex flex-col font-sans relative">

      <Header
        leftContent={
          <span className="text-sm text-slate-400 tabular">
            <span className="text-slate-100 font-medium">{courses.length}</span> courses
          </span>
        }
        rightContent={
          <>
            {user && (
              <nav className="flex items-center" aria-label="Your learning">
                <button onClick={() => navigate('/library?tab=enrolled')} className={navButton} title="My courses">
                  <Book className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden lg:inline">My courses</span>
                </button>
                <button onClick={() => navigate('/library?tab=saved')} className={navButton} title="Saved courses">
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden lg:inline">Saved</span>
                </button>
              </nav>
            )}

            {user && user.role === 'admin' && (
              <button onClick={() => navigate('/admin')} className={navButton} title="Admin dashboard">
                <ShieldCheck className="w-4 h-4 text-primary-light" aria-hidden="true" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            {user ? (
              <button
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2.5 h-9 pl-1 pr-1 sm:pr-3.5 rounded-full border border-white/[0.08] bg-dark-900 hover:border-white/20 transition-colors"
                aria-label={`Profile: ${user.name}`}
              >
                <span className="w-7 h-7 rounded-full bg-primary-DEFAULT text-white font-semibold text-sm flex items-center justify-center">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'S'}
                </span>
                <span className="text-sm font-medium text-slate-200 hidden sm:inline max-w-[10rem] truncate">
                  {user.name}
                </span>
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-primary-DEFAULT hover:bg-primary-hover active:translate-y-px text-white text-sm font-semibold transition-colors"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                Sign in
              </button>
            )}
          </>
        }
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-24">

        {/* Hero */}
        <section className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center pb-16 sm:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
            className="lg:col-span-7"
          >
            <h1 className="font-display font-medium text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-[4.25rem] text-slate-50">
              Master new skills with <em className="italic text-primary-light">AI-grounded</em> tutors.
            </h1>
            <p className="mt-6 text-lg text-slate-400 leading-relaxed max-w-[52ch]">
              Explore interactive YouTube courses. Dive into Watch Rooms equipped with transcript-aware AI, instant quizzes, and deep focus mode.
            </p>

            {/* Search: the page's main action */}
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="mt-9 max-w-xl"
            >
              <div className="flex items-center h-14 rounded-xl bg-dark-900 border border-white/10 focus-within:border-primary-light/70 transition-colors pl-4 pr-1.5">
                <Search className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
                <label htmlFor="course-search" className="sr-only">Search courses</label>
                <input
                  id="course-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (aiRecommendedCourses) setAiRecommendedCourses(null);
                  }}
                  placeholder="Search by topic, course or instructor"
                  className="flex-1 min-w-0 bg-transparent border-none px-3 text-base text-slate-100 placeholder:text-slate-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                />
                <button
                  type="button"
                  onClick={() => setIsAIMatchmakerOpen(true)}
                  className="inline-flex items-center gap-2 h-11 px-4 rounded-lg bg-primary-DEFAULT hover:bg-primary-hover active:translate-y-px text-white text-sm font-semibold transition-colors shrink-0"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Ask AI</span>
                </button>
              </div>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
              <button
                onClick={() => navigate('/fyp')}
                className="group inline-flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
              >
                <MonitorPlay className="w-4 h-4 text-primary-light" aria-hidden="true" />
                <span className="underline decoration-white/20 group-hover:decoration-primary-light underline-offset-4 transition-colors">
                  Watch short lessons
                </span>
              </button>
              <span className="text-slate-500">Courses in English and Arabic</span>
            </div>
          </motion.div>

          {/* Featured course: the real product, not a mood */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.12, ease: EASE_OUT }}
            className="lg:col-span-5 hidden md:block"
          >
            {featured ? (
              <button
                onClick={() => setSelectedCourseForModal(featured)}
                className="group block w-full text-left rounded-2xl overflow-hidden bg-dark-900 border border-white/[0.08] hover:border-white/20 transition-colors shadow-glow-strong"
                aria-label={`Open featured course: ${featured.title}`}
              >
                <div className="relative aspect-video overflow-hidden bg-dark-800">
                  <img
                    src={featured.thumbnail}
                    alt=""
                    className="w-full h-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 h-9 pl-2 pr-3.5 rounded-full bg-dark-950/85 backdrop-blur-sm text-sm font-medium text-white">
                    <span className="w-6 h-6 rounded-full bg-primary-DEFAULT flex items-center justify-center">
                      <Play className="w-3 h-3 fill-current translate-x-[1px]" aria-hidden="true" />
                    </span>
                    Start lesson 1
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-sm text-slate-400">Featured · {featured.category}</p>
                  <h2 className="font-display font-semibold text-xl text-slate-50 mt-1.5 leading-snug line-clamp-2">
                    {featured.title}
                  </h2>
                  <p className="text-sm text-slate-400 mt-2">{featured.instructor}</p>
                </div>
              </button>
            ) : (
              <div className="rounded-2xl overflow-hidden bg-dark-900 border border-white/[0.06]">
                <div className="aspect-video bg-white/[0.04] animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-1/3 bg-white/[0.06] rounded animate-pulse" />
                  <div className="h-6 w-4/5 bg-white/[0.06] rounded animate-pulse" />
                </div>
              </div>
            )}
          </motion.div>
        </section>

        {/* AI Matchmaker */}
        <AnimatePresence>
          {isAIMatchmakerOpen && (
            <AICourseMatchmaker
              onClose={() => setIsAIMatchmakerOpen(false)}
              localCourses={courses}
              onSelectCourse={(id) => navigate(`/watch/${id}`)}
              onResults={(courseIds) => {
                setAiRecommendedCourses(courseIds);
                setSearchQuery('');
                setSelectedCategory('All');
              }}
            />
          )}
        </AnimatePresence>

        {/* Catalogue */}
        <section id="catalogue" className="scroll-mt-24" aria-labelledby="catalogue-heading">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-white/[0.08]">
            <div>
              <h2 id="catalogue-heading" className="font-display font-medium text-3xl sm:text-4xl text-slate-50">
                Course catalogue
              </h2>
              <p className="text-sm text-slate-400 mt-2 tabular" aria-live="polite">
                {isLoading ? 'Loading courses…' : `${filteredCourses.length} of ${courses.length} courses`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <FilterSelect label="Difficulty" value={selectedDifficulty} onChange={(e) => setSelectedDifficulty(e.target.value)}>
                <option value="All">All levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </FilterSelect>
              <FilterSelect label="Language" value={selectedLanguage} onChange={(e) => setSelectedLanguage(e.target.value)}>
                <option value="All">All languages</option>
                <option value="English">English</option>
                <option value="Arabic">Arabic</option>
              </FilterSelect>
              <FilterSelect label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="newest">Newest first</option>
                <option value="videos_desc">Most lessons</option>
                <option value="videos_asc">Fewest lessons</option>
              </FilterSelect>
            </div>
          </div>

          {/* Category tabs */}
          <div className="relative -mx-4 sm:mx-0">
            <div className="flex gap-1 overflow-x-auto px-4 sm:px-0 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Categories">
              {categories.slice(0, 10).map((cat) => {
                const active = selectedCategory === cat && !aiRecommendedCourses;
                return (
                  <button
                    key={cat}
                    role="tab"
                    aria-selected={active}
                    onClick={() => { setSelectedCategory(cat); setAiRecommendedCourses(null); }}
                    className={`shrink-0 h-9 px-3.5 rounded-full text-sm font-medium transition-colors ${
                      active
                        ? 'bg-slate-100 text-dark-950'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    {cat === 'All' ? 'All courses' : cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI result banner */}
          {aiRecommendedCourses && (
            <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-primary-light/25 bg-indigo-950/60 px-4 py-3">
              <p className="flex items-center gap-2.5 text-sm text-slate-200">
                <Sparkles className="w-4 h-4 text-primary-light shrink-0" aria-hidden="true" />
                Showing {filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'} picked by the AI advisor.
              </p>
              <button onClick={() => setAiRecommendedCourses(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-light hover:text-white transition-colors shrink-0">
                <X className="w-4 h-4" aria-hidden="true" />
                Show all
              </button>
            </div>
          )}

          {/* Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <SkeletonCard key={i} />)}
            </div>
          ) : filteredCourses.length > 0 ? (
            <motion.ul
              key={`${selectedCategory}-${selectedDifficulty}-${selectedLanguage}-${sortBy}-${aiRecommendedCourses ? 'ai' : 'all'}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8"
            >
              {filteredCourses.map((course) => {
                const isSaved = savedCourses.includes(course.id);
                return (
                  <li
                    key={course.id}
                    className="group relative flex flex-col rounded-[14px] bg-dark-900 border border-white/[0.06] hover:border-white/[0.16] hover:-translate-y-0.5 transition-[transform,border-color] duration-300 ease-out-expo overflow-hidden"
                  >
                    <div className="relative aspect-video overflow-hidden bg-dark-800">
                      <img
                        src={course.thumbnail}
                        alt=""
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
                      />
                      <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-dark-950/85 text-xs font-medium text-slate-100 tabular">
                        <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                        {course.video_count || 3} lessons
                      </span>
                      <button
                        onClick={(e) => toggleSaved(e, course.id)}
                        aria-pressed={isSaved}
                        aria-label={isSaved ? `Remove ${course.title} from saved` : `Save ${course.title} for later`}
                        className={`absolute top-2 right-2 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                          isSaved
                            ? 'bg-pink-500 text-white'
                            : 'bg-dark-950/75 text-slate-200 hover:bg-dark-950 hover:text-white'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="p-4 pb-5 flex-1 flex flex-col">
                      <p className="text-xs text-slate-400 flex items-center gap-2 min-w-0">
                        <span className="text-primary-light font-medium truncate">{course.category}</span>
                        {course.language === 'Arabic' && (
                          <span className="inline-flex items-center gap-1 shrink-0">
                            <Languages className="w-3 h-3" aria-hidden="true" />
                            Arabic
                          </span>
                        )}
                      </p>

                      <h3 className="font-display font-semibold text-[1.08rem] text-slate-50 leading-snug mt-2 line-clamp-2">
                        {/* Stretched button: the whole card opens the course */}
                        <button
                          onClick={() => setSelectedCourseForModal(course)}
                          className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none after:rounded-[14px] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-primary-light"
                        >
                          {course.title}
                        </button>
                      </h3>

                      <p className="text-sm text-slate-400 mt-2 line-clamp-2">{course.description}</p>

                      <div className="mt-auto pt-4 flex items-center justify-between gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1.5 min-w-0">
                          <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{course.instructor}</span>
                        </span>
                        {course.difficulty && <DifficultyMeter level={course.difficulty} />}
                      </div>
                    </div>
                  </li>
                );
              })}
            </motion.ul>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 px-6 py-16 text-center max-w-xl mx-auto mt-6">
              <Search className="w-6 h-6 text-slate-500 mx-auto" aria-hidden="true" />
              <h3 className="font-display font-medium text-2xl text-slate-50 mt-4">No courses match</h3>
              <p className="text-slate-400 mt-2">
                {searchQuery
                  ? <>Nothing found for “{searchQuery}”. Try a broader topic, or clear the filters.</>
                  : 'No course fits these filters. Clear them to see the full catalogue.'}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={clearAll}
                  className="mt-6 inline-flex items-center h-10 px-4 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-white text-sm font-medium transition-colors"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Enrol dialog */}
      <AnimatePresence>
        {selectedCourseForModal && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/70"
              onClick={() => setSelectedCourseForModal(null)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="enrol-title"
              dir="rtl"
              lang="ar"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className="relative z-10 w-full sm:max-w-md bg-dark-900 border border-white/10 rounded-t-2xl sm:rounded-2xl shadow-glow-strong overflow-hidden"
            >
              <div className="relative aspect-[16/7] bg-dark-800 overflow-hidden">
                <img src={selectedCourseForModal.thumbnail} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-900 to-transparent" />
                <button
                  onClick={() => setSelectedCourseForModal(null)}
                  aria-label="إغلاق"
                  className="absolute top-3 left-3 w-10 h-10 rounded-full bg-dark-950/80 text-slate-200 hover:text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="p-6 pt-2">
                <h3 id="enrol-title" className="font-display font-semibold text-2xl text-slate-50 leading-tight">
                  تأكيد التسجيل في الكورس
                </h3>
                <p className="text-[15px] text-slate-400 mt-3 leading-relaxed">
                  أنت على وشك الدخول إلى <strong className="text-slate-100 font-medium" dir="auto">{selectedCourseForModal.title}</strong>. هل ترغب في التسجيل رسمياً لمتابعة تقدمك أم ترغب في المطالعة فقط؟
                </p>

                <div className="mt-7 flex flex-col gap-2.5">
                  <button
                    autoFocus
                    onClick={() => {
                      // Here you would typically dispatch an API call to enroll
                      navigate(`/watch/${selectedCourseForModal.first_video_id || 'python-setup-vars'}`);
                      setSelectedCourseForModal(null);
                    }}
                    className="group w-full h-12 rounded-xl bg-primary-DEFAULT hover:bg-primary-hover active:translate-y-px text-white font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    تأكيد التسجيل
                    <ArrowRight className="w-4 h-4 rotate-180 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                  </button>

                  <button
                    onClick={() => {
                      navigate(`/watch/${selectedCourseForModal.first_video_id || 'python-setup-vars'}`);
                      setSelectedCourseForModal(null);
                    }}
                    className="w-full h-12 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-slate-100 font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    مطالعة فقط
                  </button>

                  <button
                    onClick={() => setSelectedCourseForModal(null)}
                    className="w-full h-11 rounded-xl text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
