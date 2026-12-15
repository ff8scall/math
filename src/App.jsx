import React, { Suspense, lazy } from 'react';
import { Routes, Route, useParams } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import ErrorBoundary from './components/common/ErrorBoundary';
import GlobalLoading from './components/common/GlobalLoading';
import HomePage from './pages/HomePage';
import GradeSelection from './pages/GradeSelection';
import Curriculum from './pages/Curriculum';
import NotFound from './pages/NotFound';
import { lessonLoaders, pageLoaders, toolLoaders } from './routes/loaders';
import { getWorksheetTopic } from './data/worksheetTopics';

const toPages = (loaders) => Object.entries(loaders).map(([path, load]) => [path, lazy(load)]);

const lessons = toPages(lessonLoaders);
const pages = toPages(pageLoaders);
const tools = toPages(toolLoaders);
const Worksheet = tools.find(([path]) => path === 'worksheet')[1];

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
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </MainLayout>
    </div>
  );
}

export default App;
