import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import QAComponent from './components/QAComponent'
import CookingList from './components/CookingList'
import ContactUs from './components/ContactUs'
import BlogsAndArticles from './components/BlogsAndArticles'
import BlogDetail from './components/BlogDetail'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css'

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    background: {
      default: '#ffffff',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<QAComponent />} />
          <Route path="/cooking-list" element={<CookingList />} />
          <Route path="/contact-us" element={<ContactUs />} />
          <Route path="/blogs-and-articles" element={<BlogsAndArticles />} />
          <Route path="/blog-detail" element={<BlogDetail />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
