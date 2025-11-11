import Header from "../Header";
import Footer from "../Footer";

/**
 * PageLayout component - Wrapper for pages with Header and Footer
 * @param {Object} props
 * @param {React.ReactNode} props.children - Page content
 * @param {boolean} props.showHeader - Whether to show header (default: true)
 * @param {boolean} props.showFooter - Whether to show footer (default: true)
 * @param {string} props.className - Additional CSS classes
 */
export default function PageLayout({ 
  children, 
  showHeader = true, 
  showFooter = true,
  className = "" 
}) {
  return (
    <div className={`min-h-screen flex flex-col ${className}`}>
      {showHeader && <Header />}
      <main className="flex-1">
        {children}
      </main>
      {showFooter && <Footer />}
    </div>
  );
}

