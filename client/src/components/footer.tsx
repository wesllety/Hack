import { Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-sm text-gray-600">
          <p className="flex items-center justify-center gap-1">
            &copy; 2024 YT Comment Extractor. Desenvolvido com{' '}
            <Heart className="text-youtube-red" size={16} />
            para a comunidade.
          </p>
          <p className="mt-2 space-x-2">
            <a href="#" className="hover:text-gray-900">Termos de Uso</a>
            <span>·</span>
            <a href="#" className="hover:text-gray-900">Política de Privacidade</a>
            <span>·</span>
            <a href="#" className="hover:text-gray-900">Contato</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
