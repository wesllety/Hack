import { MessageSquare } from "lucide-react";

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-youtube-red rounded flex items-center justify-center">
              <MessageSquare className="text-white" size={16} />
            </div>
            <h1 className="text-xl font-bold text-gray-900">YT Comment Extractor</h1>
          </div>
          <nav className="hidden md:flex items-center space-x-6">
            <a href="#" className="text-gray-600 hover:text-gray-900 font-medium">Início</a>
            <a href="#" className="text-gray-600 hover:text-gray-900 font-medium">Sobre</a>
            <a href="#" className="text-gray-600 hover:text-gray-900 font-medium">Contato</a>
          </nav>
          <button className="md:hidden">
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
