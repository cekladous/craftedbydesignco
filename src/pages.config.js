import About from './pages/About';
import Capabilities from './pages/Capabilities';
import Contact from './pages/Contact';
import Home from './pages/Home';
import Portfolio from './pages/Portfolio';
import Process from './pages/Process';
import Sitemap from './pages/Sitemap';
import __Layout from './Layout.jsx';


export const PAGES = {
    "About": About,
    "Capabilities": Capabilities,
    "Contact": Contact,
    "Home": Home,
    "Portfolio": Portfolio,
    "Process": Process,
    "Sitemap": Sitemap,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};