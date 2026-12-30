import React, { Suspense, lazy } from 'react';
import { Routes, Route, useLocation, useParams } from 'react-router-dom';
import NextGate from './components/common/NextGate';
import MainLayout from './components/layout/MainLayout';
import ErrorBoundary from './components/common/ErrorBoundary';
import GlobalLoading from './components/common/GlobalLoading';
import HomePage from './pages/HomePage';
import GradeSelection from './pages/GradeSelection';
import Curriculum from './pages/Curriculum';
import NotFound from './pages/NotFound';
import { lessonLoaders, loadLessonPage, pageLoaders, toolLoaders } from './routes/loaders';
import { getLesson } from './lessons/map';
import { getWorksheetTopic } from './data/worksheetTopics';

const toPages = (loaders) => Object.entries(loaders).map(([path, load]) => [path, lazy(load)]);

const lessons = toPages(lessonLoaders);
const pages = toPages(pageLoaders);
const tools = toPages(toolLoaders);
const Worksheet = tools.find(([path]) => path === 'worksheet')[1];

const LessonPage = lazy(loadLessonPage);

const isGrade = (gradeId) => /^[1-6]$/.test(gradeId);

const GradePage = () => {
  const { gradeId } = useParams();
  return isGrade(gradeId) ? <Curriculum gradeId={gradeId} /> : <NotFound />;
};

// The key resets the tool when a link leads to the same tool of another grade
const GradeTool = ({ Tool }) => {
  const { gradeId } = useParams();
  return isGrade(gradeId) ? <Tool key={gradeId} /> : <NotFound />;
};

// /grade/3/worksheet/division
const TopicWorksheet = () => {
  const { gradeId, topicId } = useParams();
  return getWorksheetTopic(gradeId, topicId) ? <Worksheet key={`${gradeId}/${topicId}`} /> : <NotFound />;
};

// /grade/3/division/1. The key starts a fresh lesson when a link leads to the next one
const GradeLesson = () => {
  const path = useLocation().pathname.replace(/\/+$/, '');
  return getLesson(path) ? <LessonPage key={path} /> : <NotFound />;
};

function App() {
  return (
    <div className="App">
      <MainLayout>
        <ErrorBoundary>
          <Suspense fallback={<GlobalLoading />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/grade-selection" element={<GradeSelection />} />
              <Route path="/grade/:gradeId" element={<GradePage />} />
              {[...pages, ...lessons].map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
              {tools.map(([path, Tool]) => <Route key={path} path={`/grade/:gradeId/${path}`} element={<GradeTool Tool={Tool} />} />)}
              <Route path="/grade/:gradeId/worksheet/:topicId" element={<TopicWorksheet />} />
              <Route path="/grade/:gradeId/:unitId/:number" element={<GradeLesson />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
        <NextGate />
      </MainLayout>
    </div>
  );
}

export default App;
